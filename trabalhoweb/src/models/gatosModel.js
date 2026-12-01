const db = require('../db');

async function listar() {
  const [linhas] = await db.query(
    'SELECT id_gatos, nome, descr, dispo, img FROM banco_gatos ORDER BY id_gatos'
  );
  return linhas;
}

module.exports = { listar };
