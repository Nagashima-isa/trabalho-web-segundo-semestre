const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const pasta = path.join(__dirname, '..', 'bancos');
fs.mkdirSync(pasta, { recursive: true });

const db = new DatabaseSync(path.join(pasta, 'trabalhoweb.db'));

const SQL_USERS = `
  CREATE TABLE IF NOT EXISTS banco_users (
    id_usuario INTEGER PRIMARY KEY AUTOINCREMENT,
    nome  TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL,
    nivel TEXT NOT NULL DEFAULT 'usuario'
  );
`;

db.exec(SQL_USERS);
db.exec(`
  CREATE TABLE IF NOT EXISTS banco_vol (
    volId   INTEGER PRIMARY KEY AUTOINCREMENT,
    nomeVol TEXT NOT NULL,
    dispVol TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS banco_gatos (
    id_gatos   INTEGER PRIMARY KEY AUTOINCREMENT,
    nome       TEXT NOT NULL,
    descr      TEXT NOT NULL,
    data_cgd   TEXT NOT NULL,
    histMedico TEXT NOT NULL,
    dispo      INTEGER NOT NULL DEFAULT 1,
    img        TEXT NOT NULL
  );
`);

const defUsers = db.prepare("SELECT sql FROM sqlite_master WHERE name = 'banco_users'").get();
const { n: totalUsers } = db.prepare('SELECT COUNT(*) AS n FROM banco_users').get();
if (totalUsers === 0 && /nome\s+TEXT NOT NULL UNIQUE/i.test(defUsers.sql)) {
  db.exec('DROP TABLE banco_users');
  db.exec(SQL_USERS);
}

async function query(sql, params = []) {
  const stmt = db.prepare(sql);
  if (/^\s*(select|pragma|with)\b/i.test(sql)) {
    return [stmt.all(...params)];
  }
  const r = stmt.run(...params);
  return [{ affectedRows: r.changes, insertId: Number(r.lastInsertRowid) }];
}

module.exports = { query };
