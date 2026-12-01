const sessao = require('./sessao');

// Só deixa passar quem está logado
function exigirLogin(req, res, next) {
  const usuario = sessao.usuarioLogado(req);
  if (!usuario) return res.status(401).json({ erro: 'Você precisa estar logado.' });
  req.usuario = usuario;
  next();
}

// Só deixa passar administradores (nivel = 'admin')
function exigirAdmin(req, res, next) {
  exigirLogin(req, res, () => {
    if (req.usuario.nivel !== 'admin') {
      return res.status(403).json({ erro: 'Apenas administradores podem fazer isso.' });
    }
    next();
  });
}

module.exports = { exigirLogin, exigirAdmin };
