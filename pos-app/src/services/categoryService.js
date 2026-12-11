const pool = require('../config/db');
const AppError = require('../utils/AppError');

async function list() {
  const [rows] = await pool.execute(
    `SELECT c.id, c.name, COUNT(p.id) AS product_count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id, c.name ORDER BY c.name`
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT id, name FROM categories WHERE id = ?', [id]);
  if (!rows.length) throw new AppError('Kategori tidak ditemukan.', 404);
  return rows[0];
}

async function create({ name }) {
  const [r] = await pool.execute('INSERT INTO categories (name) VALUES (?)', [name]);
  return r.insertId;
}

async function update(id, { name }) {
  await findById(id);
  await pool.execute('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
}

// FK products.category_id = ON DELETE SET NULL -> produk tidak ikut terhapus
async function remove(id) {
  await findById(id);
  await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
}

module.exports = { list, findById, create, update, remove };
