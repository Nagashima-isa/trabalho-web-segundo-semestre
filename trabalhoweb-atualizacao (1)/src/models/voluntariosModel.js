const db = require('../db');

async function listar() {
  const [linhas] = await db.query(
    'SELECT volId AS id, nomeVol AS nome, dispVol AS disp FROM banco_vol ORDER BY volId'
  );
  return linhas;
}

async function criar(nome, disp) {
  const [r] = await db.query(
    'INSERT INTO banco_vol (nomeVol, dispVol) VALUES (?, ?)',
    [nome, disp]
  );
  return { id: r.insertId, nome, disp };
}

async function atualizar(id, nome, disp) {
  const [r] = await db.query(
    'UPDATE banco_vol SET nomeVol = ?, dispVol = ? WHERE volId = ?',
    [nome, disp, id]
  );
  return r.affectedRows > 0;
}

async function remover(id) {
  const [r] = await db.query('DELETE FROM banco_vol WHERE volId = ?', [id]);
  return r.affectedRows > 0;
}

async function removerTodos() {
  await db.query('DELETE FROM banco_vol');
}

async function buscar(id) {
  const [linhas] = await db.query(
    'SELECT volId AS id, nomeVol AS nome, dispVol AS disp FROM banco_vol WHERE volId = ?',
    [id]
  );
  return linhas[0] || null;
}

module.exports = { listar, buscar, criar, atualizar, remover, removerTodos };
