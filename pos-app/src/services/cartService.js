const pool = require('../config/db');
const AppError = require('../utils/AppError');
const productService = require('./productService');

// Keranjang disimpan di session: { [productId]: qty }
function getCart(req) {
  if (!req.session.cart) req.session.cart = {};
  return req.session.cart;
}

async function add(req, productId, qty) {
  const product = await productService.getOrFail(productId);
  const cart = getCart(req);
  const newQty = (cart[productId] || 0) + qty;
  if (newQty > product.stock) {
    throw new AppError(`Stok "${product.name}" tidak cukup (tersisa ${product.stock}).`, 400);
  }
  cart[productId] = newQty;
}

async function setQty(req, productId, qty) {
  const cart = getCart(req);
  if (!cart[productId]) throw new AppError('Produk tidak ada di keranjang.', 404);
  const product = await productService.getOrFail(productId);
  if (qty > product.stock) {
    throw new AppError(`Stok "${product.name}" tidak cukup (tersisa ${product.stock}).`, 400);
  }
  cart[productId] = qty;
}

function remove(req, productId) {
  delete getCart(req)[productId];
}

function clear(req) {
  req.session.cart = {};
}

// Harga selalu diambil dari database, bukan dari input klien
async function detail(req) {
  const cart = getCart(req);
  const ids = Object.keys(cart).map(Number);
  if (!ids.length) return { items: [], total: 0 };

  const [rows] = await pool.query(
    'SELECT id, sku, name, price, stock FROM products WHERE id IN (?) ORDER BY name',
    [ids]
  );
  // Buang produk yang sudah dihapus dari katalog
  const foundIds = new Set(rows.map((r) => r.id));
  ids.forEach((id) => { if (!foundIds.has(id)) delete cart[id]; });

  const items = rows.map((p) => ({ ...p, qty: cart[p.id], subtotal: p.price * cart[p.id] }));
  const total = items.reduce((sum, i) => sum + i.subtotal, 0);
  return { items, total };
}

module.exports = { getCart, add, setQty, remove, clear, detail };
