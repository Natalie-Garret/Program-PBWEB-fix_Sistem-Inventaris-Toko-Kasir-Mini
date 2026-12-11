const crypto = require('crypto');
const pool = require('../config/db');
const AppError = require('../utils/AppError');

function makeInvoiceNo() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `INV-${ymd}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

/**
 * Checkout atomik: kunci baris produk (FOR UPDATE), cek stok, kurangi stok,
 * simpan transaksi induk + detail. Gagal di mana pun -> ROLLBACK.
 */
async function checkout(cashier, cart, paid) {
  const entries = Object.entries(cart).map(([id, qty]) => ({ id: Number(id), qty: Number(qty) }));
  if (!entries.length) throw new AppError('Keranjang masih kosong.', 400);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const ids = entries.map((e) => e.id);
    const [products] = await conn.query(
      'SELECT id, name, price, stock FROM products WHERE id IN (?) ORDER BY id FOR UPDATE',
      [ids]
    );
    const byId = new Map(products.map((p) => [p.id, p]));

    let total = 0;
    const detailRows = [];
    for (const { id, qty } of entries) {
      const p = byId.get(id);
      if (!p) throw new AppError('Ada produk di keranjang yang sudah tidak tersedia.', 400);
      if (qty > p.stock) throw new AppError(`Stok "${p.name}" tidak cukup (tersisa ${p.stock}).`, 400);
      const subtotal = p.price * qty;
      total += subtotal;
      detailRows.push({ product: p, qty, subtotal });
    }

    if (paid < total) throw new AppError('Uang yang dibayarkan kurang dari total belanja.', 400);

    const [trx] = await conn.execute(
      `INSERT INTO transactions (invoice_no, cashier_id, cashier_name, total, paid, change_amount)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [makeInvoiceNo(), cashier.id, cashier.name, total, paid, paid - total]
    );
    const trxId = trx.insertId;

    await conn.query(
      `INSERT INTO transaction_details (transaction_id, product_id, product_name, price, qty, subtotal) VALUES ?`,
      [detailRows.map((r) => [trxId, r.product.id, r.product.name, r.product.price, r.qty, r.subtotal])]
    );

    for (const r of detailRows) {
      await conn.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [r.qty, r.product.id]);
    }

    await conn.commit();
    return trxId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

function buildFilter({ from, to, cashierId }) {
  let where = ' WHERE 1 = 1';
  const params = [];
  if (cashierId) { where += ' AND t.cashier_id = ?'; params.push(cashierId); }
  if (from) { where += ' AND t.created_at >= ?'; params.push(from); }
  if (to) { where += ' AND t.created_at < DATE_ADD(?, INTERVAL 1 DAY)'; params.push(to); }
  return { where, params };
}

const toDateStr = (d) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);

async function list({ from, to, cashierId, limit } = {}) {
  const { where, params } = buildFilter({ from: toDateStr(from), to: toDateStr(to), cashierId });
  const lim = limit ? ` LIMIT ${Number(limit)}` : '';
  const [rows] = await pool.execute(
    `SELECT t.id, t.invoice_no, t.cashier_name, t.total, t.paid, t.change_amount, t.created_at,
            (SELECT COALESCE(SUM(d.qty), 0) FROM transaction_details d WHERE d.transaction_id = t.id) AS items
       FROM transactions t ${where}
      ORDER BY t.created_at DESC, t.id DESC${lim}`,
    params
  );
  const summary = rows.reduce(
    (s, r) => ({ count: s.count + 1, revenue: s.revenue + r.total, items: s.items + Number(r.items) }),
    { count: 0, revenue: 0, items: 0 }
  );
  return { rows, summary };
}

async function getById(id, { cashierId } = {}) {
  const [rows] = await pool.execute('SELECT * FROM transactions WHERE id = ?', [id]);
  const trx = rows[0];
  // Kasir hanya boleh melihat transaksinya sendiri
  if (!trx || (cashierId && trx.cashier_id !== cashierId)) {
    throw new AppError('Transaksi tidak ditemukan.', 404);
  }
  const [details] = await pool.execute(
    'SELECT id, product_name, price, qty, subtotal FROM transaction_details WHERE transaction_id = ? ORDER BY id',
    [id]
  );
  return { trx, details };
}

async function todaySummary() {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue
       FROM transactions WHERE created_at >= CURDATE()`
  );
  return { count: Number(rows[0].count), revenue: Number(rows[0].revenue) };
}

module.exports = { checkout, list, getById, todaySummary };
