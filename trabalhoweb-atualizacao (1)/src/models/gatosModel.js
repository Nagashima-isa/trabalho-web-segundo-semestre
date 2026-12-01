const db = require('../db');

const CAMPOS = 'id_gatos AS id, nome, descr, data_cgd, histMedico, dispo, img';

async function listar() {
  const [linhas] = await db.query(`SELECT ${CAMPOS} FROM banco_gatos ORDER BY id_gatos`);
  return linhas;
}

async function buscar(id) {
  const [linhas] = await db.query(`SELECT ${CAMPOS} FROM banco_gatos WHERE id_gatos = ?`, [id]);
  return linhas[0] || null;
}

async function criar(g) {
  const [r] = await db.query(
    'INSERT INTO banco_gatos (nome, descr, data_cgd, histMedico, dispo, img) VALUES (?, ?, ?, ?, ?, ?)',
    [g.nome, g.descr, g.data_cgd, g.histMedico, g.dispo, g.img]
  );
  return { id: r.insertId, ...g };
}

async function atualizar(id, g) {
  const [r] = await db.query(
    'UPDATE banco_gatos SET nome = ?, descr = ?, data_cgd = ?, histMedico = ?, dispo = ?, img = ? WHERE id_gatos = ?',
    [g.nome, g.descr, g.data_cgd, g.histMedico, g.dispo, g.img, id]
  );
  return r.affectedRows > 0;
}

async function remover(id) {
  const [r] = await db.query('DELETE FROM banco_gatos WHERE id_gatos = ?', [id]);
  return r.affectedRows > 0;
}

// Usado pelas adoções: marca o gato como adotado (0) ou disponível (1)
async function definirDisponivel(id, disponivel) {
  await db.query('UPDATE banco_gatos SET dispo = ? WHERE id_gatos = ?', [disponivel ? 1 : 0, id]);
}

module.exports = { listar, buscar, criar, atualizar, remover, definirDisponivel };
