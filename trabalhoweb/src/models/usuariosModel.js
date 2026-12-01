// src/models/usuariosModel.js
const db = require('../db');

async function criar(nome, email, senha) {
  const [r] = await db.query(
    'INSERT INTO banco_users (nome, email, senha) VALUES (?, ?, ?)',
    [nome, email, senha]
  );
  return { id: r.insertId, nome, email, nivel: 'usuario' };
}

async function buscarPorEmail(email) {
  const [linhas] = await db.query(
    'SELECT id_usuario AS id, nome, email, senha, nivel FROM banco_users WHERE email = ?',
    [email]
  );
  return linhas[0] || null;
}

// Edita nome e e-mail; a senha só muda se uma nova for informada
async function atualizar(id, nome, email, senha) {
  if (senha) {
    await db.query(
      'UPDATE banco_users SET nome = ?, email = ?, senha = ? WHERE id_usuario = ?',
      [nome, email, senha, id]
    );
  } else {
    await db.query(
      'UPDATE banco_users SET nome = ?, email = ? WHERE id_usuario = ?',
      [nome, email, id]
    );
  }
}

// Apaga a conta
async function remover(id) {
  await db.query('DELETE FROM banco_users WHERE id_usuario = ?', [id]);
}

module.exports = { criar, buscarPorEmail, atualizar, remover };