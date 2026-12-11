const asyncHandler = require('../utils/asyncHandler');
const backUrl = require('../utils/back');
const productService = require('../services/productService');
const categoryService = require('../services/categoryService');
const cartService = require('../services/cartService');
const transactionService = require('../services/transactionService');

exports.pos = asyncHandler(async (req, res) => {
  const filters = req.validated.query;
  const [products, categories, cart] = await Promise.all([
    productService.list(filters),
    categoryService.list(),
    cartService.detail(req),
  ]);
  res.render('kasir/pos', { title: 'Kasir', products, categories, filters, cart });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, qty } = req.validated.body;
  await cartService.add(req, productId, qty);
  res.redirect(backUrl(req, '/kasir'));
});

exports.updateCart = asyncHandler(async (req, res) => {
  await cartService.setQty(req, req.validated.params.id, req.validated.body.qty);
  res.redirect('/kasir');
});

exports.removeFromCart = (req, res) => {
  cartService.remove(req, req.validated.params.id);
  res.redirect('/kasir');
};

exports.clearCart = (req, res) => {
  cartService.clear(req);
  res.redirect('/kasir');
};

exports.checkout = asyncHandler(async (req, res) => {
  const trxId = await transactionService.checkout(
    req.session.user,
    cartService.getCart(req),
    req.validated.body.paid
  );
  cartService.clear(req);
  req.session.flash = { type: 'success', messages: ['Transaksi berhasil. Stok produk telah diperbarui.'] };
  res.redirect(`/kasir/receipt/${trxId}`);
});

exports.history = asyncHandler(async (req, res) => {
  const { rows, summary } = await transactionService.list({ cashierId: req.session.user.id, limit: 50 });
  res.render('kasir/history', { title: 'Riwayat Transaksi Saya', transactions: rows, summary });
});

exports.receipt = asyncHandler(async (req, res) => {
  const { trx, details } = await transactionService.getById(req.validated.params.id, {
    cashierId: req.session.user.id,
  });
  res.render('receipt', { title: `Nota ${trx.invoice_no}`, trx, details, backUrl: '/kasir' });
});
