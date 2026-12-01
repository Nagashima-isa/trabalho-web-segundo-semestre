// src/routes/auth.js
const express = require('express');
const usuariosModel = require('../models/usuariosModel');
const sessao = require('../sessao');

const router = express.Router();

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

// Confere nome, e-mail e senha. Na edição a senha é opcional (vazia = manter a atual).
function lerDados(body, senhaObrigatoria) {
  const nome = texto(body?.nome);
  const email = texto(body?.email).toLowerCase();
  const senha = typeof body?.senha === 'string' ? body.senha : '';

  if (nome.length < 2 || nome.length > 100) {
    return { erro: 'Informe seu nome (até 100 caracteres).' };
  }
  if (!EMAIL_VALIDO.test(email) || email.length > 150) {
    return { erro: 'Informe um e-mail válido.' };
  }
  if ((senhaObrigatoria || senha) && (senha.length < 6 || senha.length > 100)) {
    return { erro: 'A senha deve ter de 6 a 100 caracteres.' };
  }
  return { nome, email, senha };
}

function emailRepetido(err) {
  return /UNIQUE|ER_DUP_ENTRY/.test(`${err.code} ${err.message}`);
}

// POST /api/auth/cadastro -> cria a conta
router.post('/cadastro', async (req, res) => {
  const dados = lerDados(req.body, true);
  if (dados.erro) return res.status(400).json({ erro: dados.erro });

  try {
    const usuario = await usuariosModel.criar(dados.nome, dados.email, dados.senha);
    res.status(201).json(usuario);
  } catch (err) {
    if (emailRepetido(err)) {
      return res.status(409).json({ erro: 'Já existe uma conta com esse e-mail.' });
    }
    throw err;
  }
});

// POST /api/auth/login -> confere e-mail e senha no banco e abre a sessão
router.post('/login', async (req, res) => {
  const email = texto(req.body?.email).toLowerCase();
  const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';

  const usuario = email ? await usuariosModel.buscarPorEmail(email) : null;

  if (!usuario || usuario.senha !== senha) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
  }

  const publico = { id: usuario.id, nome: usuario.nome, email: usuario.email, nivel: usuario.nivel };
  sessao.criar(res, publico);
  res.json(publico);
});

// GET /api/auth/me -> quem está logado ({ usuario: null } se ninguém)
router.get('/me', (req, res) => {
  res.json({ usuario: sessao.usuarioLogado(req) });
});

// PUT /api/auth/me -> o usuário logado edita os próprios dados
router.put('/me', async (req, res) => {
  const logado = sessao.usuarioLogado(req);
  if (!logado) return res.status(401).json({ erro: 'Você precisa estar logado.' });

  const dados = lerDados(req.body, false);
  if (dados.erro) return res.status(400).json({ erro: dados.erro });

  try {
    await usuariosModel.atualizar(logado.id, dados.nome, dados.email, dados.senha);
  } catch (err) {
    if (emailRepetido(err)) {
      return res.status(409).json({ erro: 'Já existe uma conta com esse e-mail.' });
    }
    throw err;
  }

  const atualizado = { ...logado, nome: dados.nome, email: dados.email };
  sessao.atualizar(req, atualizado);
  res.json(atualizado);
});

// DELETE /api/auth/me -> o usuário logado exclui a própria conta
router.delete('/me', async (req, res) => {
  const logado = sessao.usuarioLogado(req);
  if (!logado) return res.status(401).json({ erro: 'Você precisa estar logado.' });

  try {
    await usuariosModel.remover(logado.id);
  } catch (err) {
    if (/FOREIGN KEY/i.test(`${err.code} ${err.message}`)) {
      return res.status(409).json({ erro: 'Você tem adoções registradas. Cancele-as antes de excluir a conta.' });
    }
    throw err;
  }
  sessao.encerrar(req, res);
  res.status(204).end();
});

// POST /api/auth/logout -> sai
router.post('/logout', (req, res) => {
  sessao.encerrar(req, res);
  res.status(204).end();
});

module.exports = router;