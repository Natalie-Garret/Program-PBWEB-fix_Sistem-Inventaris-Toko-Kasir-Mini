const bcrypt = require('bcrypt');
const pool = require('../config/db');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 10;

// Pendaftaran publik selalu menghasilkan role 'kasir'; akun admin dibuat lewat migrate.js
async function register({ name, username, password }) {
  const [exist] = await pool.execute('SELECT id FROM users WHERE username = ?', [username]);
  if (exist.length) throw new AppError('Username sudah digunakan.', 409);

  const hash = await bcrypt.hash(password, SALT_ROUNDS);
  const [result] = await pool.execute(
    'INSERT INTO users (name, username, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, username, hash, 'kasir']
  );
  return result.insertId;
}

async function login(username, password) {
  const [rows] = await pool.execute(
    'SELECT id, name, username, password_hash, role FROM users WHERE username = ?',
    [username]
  );
  const user = rows[0];
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!ok) throw new AppError('Username atau password salah.', 400);
  return { id: user.id, name: user.name, username: user.username, role: user.role };
}

module.exports = { register, login };
