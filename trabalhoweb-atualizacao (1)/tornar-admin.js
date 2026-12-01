// Uso: node tornar-admin.js email@exemplo.com
// Promove uma conta já cadastrada a administrador (depois, saia e entre de novo).
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const email = (process.argv[2] || '').trim().toLowerCase();
if (!email) {
  console.log('Uso: node tornar-admin.js email@exemplo.com');
  process.exit(1);
}

const db = new DatabaseSync(path.join(__dirname, 'bancos', 'trabalhoweb.db'));
const r = db.prepare("UPDATE banco_users SET nivel = 'admin' WHERE email = ?").run(email);
console.log(r.changes ? `${email} agora é administrador. Saia e entre de novo.` : 'Nenhum usuário com esse e-mail.');
