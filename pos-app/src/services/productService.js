const pool = require('../config/db');
const AppError = require('../utils/AppError');

async function list({ q, categoryId } = {}) {
  let sql = `SELECT p.id, p.sku, p.name, p.price, p.stock, p.category_id, c.name AS category_name
               FROM products p LEFT JOIN categories c ON c.id = p.category_id
              WHERE 1 = 1`;
  const params = [];
  if (q) {
    sql += ' AND (p.name LIKE ? OR p.sku LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }
  if (categoryId) {
    sql += ' AND p.category_id = ?';
    params.push(categoryId);
  }
  sql += ' ORDER BY p.name';
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, sku, name, price, stock, category_id FROM products WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function getOrFail(id) {
  const p = await findById(id);
  if (!p) throw new AppError('Produk tidak ditemukan.', 404);
  return p;
}

async function create({ sku, name, categoryId, price, stock }) {
  const [r] = await pool.execute(
    'INSERT INTO products (category_id, sku, name, price, stock) VALUES (?, ?, ?, ?, ?)',
    [categoryId ?? null, sku, name, price, stock]
  );
  return r.insertId;
}

async function update(id, { sku, name, categoryId, price, stock }) {
  await getOrFail(id);
  await pool.execute(
    'UPDATE products SET category_id = ?, sku = ?, name = ?, price = ?, stock = ? WHERE id = ?',
    [categoryId ?? null, sku, name, price, stock, id]
  );
}

// FK transaction_details.product_id = ON DELETE SET NULL -> riwayat transaksi tetap utuh
async function remove(id) {
  await getOrFail(id);
  await pool.execute('DELETE FROM products WHERE id = ?', [id]);
}

async function lowStock(threshold = 5) {
  const [rows] = await pool.execute(
    'SELECT id, sku, name, stock FROM products WHERE stock <= ? ORDER BY stock ASC, name ASC',
    [threshold]
  );
  return rows;
}

module.exports = { list, findById, getOrFail, create, update, remove, lowStock };
