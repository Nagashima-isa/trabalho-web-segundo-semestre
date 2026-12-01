const db = require('../db');

async function criar(idGato, idUsuario, telefone) {
  const [r] = await db.query(
    'INSERT INTO banco_adocoes (id_gatos, id_usuario, telefone) VALUES (?, ?, ?)',
    [idGato, idUsuario, telefone]
  );
  return { id: r.insertId, idGato, idUsuario, telefone };
}

// CONSULTA CRUZADA: junta adoções + gatos + usuários, com filtros opcionais
async function listar({ idGato = null, idUsuario = null } = {}) {
  const filtros = [];
  const params = [];
  if (idGato !== null) { filtros.push('a.id_gatos = ?'); params.push(idGato); }
  if (idUsuario !== null) { filtros.push('a.id_usuario = ?'); params.push(idUsuario); }
  const where = filtros.length ? 'WHERE ' + filtros.join(' AND ') : '';

  const [linhas] = await db.query(
    `SELECT a.id_adocao AS id, a.data_adocao AS data, a.telefone,
            g.id_gatos AS gatoId, g.nome AS gato, g.histMedico,
            u.id_usuario AS usuarioId, u.nome AS adotante, u.email
       FROM banco_adocoes a
       JOIN banco_gatos g ON g.id_gatos = a.id_gatos
       JOIN banco_users u ON u.id_usuario = a.id_usuario
       ${where}
      ORDER BY a.id_adocao DESC`,
    params
  );
  return linhas;
}

async function buscar(id) {
  const [linhas] = await db.query(
    'SELECT id_adocao AS id, id_gatos AS idGato, id_usuario AS idUsuario FROM banco_adocoes WHERE id_adocao = ?',
    [id]
  );
  return linhas[0] || null;
}

async function remover(id) {
  const [r] = await db.query('DELETE FROM banco_adocoes WHERE id_adocao = ?', [id]);
  return r.affectedRows > 0;
}

// Quantas adoções um gato tem (usado para barrar a exclusão do gato)
async function contarPorGato(idGato) {
  const [linhas] = await db.query('SELECT COUNT(*) AS n FROM banco_adocoes WHERE id_gatos = ?', [idGato]);
  return linhas[0].n;
}

module.exports = { criar, listar, buscar, remover, contarPorGato };
