const crypto = require('crypto');

const NOME_COOKIE = 'sessao';
const DURACAO_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const sessoes = new Map();

function lerCookie(req, nome) {
  const bruto = req.headers.cookie;
  if (!bruto) return null;
  for (const par of bruto.split(';')) {
    const [chave, ...resto] = par.trim().split('=');
    if (chave === nome) return decodeURIComponent(resto.join('='));
  }
  return null;
}

function criar(res, usuario) {
  const token = crypto.randomBytes(32).toString('hex');
  sessoes.set(token, { usuario, expira: Date.now() + DURACAO_MS });
  res.setHeader(
    'Set-Cookie',
    `${NOME_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${DURACAO_MS / 1000}`
  );
}

function pegar(req) {
  const token = lerCookie(req, NOME_COOKIE);
  const sessao = token && sessoes.get(token);
  if (!sessao) return null;
  if (sessao.expira < Date.now()) {
    sessoes.delete(token);
    return null;
  }
  return { token, sessao };
}

// Devolve o usuário logado (ou null)
function usuarioLogado(req) {
  const s = pegar(req);
  return s ? s.sessao.usuario : null;
}

// Atualiza os dados do usuário guardados na sessão (depois de editar o perfil)
function atualizar(req, usuario) {
  const s = pegar(req);
  if (s) s.sessao.usuario = usuario;
}

function encerrar(req, res) {
  const token = lerCookie(req, NOME_COOKIE);
  if (token) sessoes.delete(token);
  res.setHeader('Set-Cookie', `${NOME_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

module.exports = { criar, usuarioLogado, atualizar, encerrar };