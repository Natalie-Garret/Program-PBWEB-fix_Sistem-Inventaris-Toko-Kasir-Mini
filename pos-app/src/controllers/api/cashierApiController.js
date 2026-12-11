const asyncHandler = require('../../utils/asyncHandler');
const productService = require('../../services/productService');
const cartService = require('../../services/cartService');
const transactionService = require('../../services/transactionService');

const ok = (res, data, message, status = 200) => {
  const body = { success: true };
  if (message) body.message = message;
  if (data !== undefined) body.data = data;
  return res.status(status).json(body);
};

exports.productList = asyncHandler(async (req, res) => ok(res, await productService.list(req.validated.query)));

exports.cartGet = asyncHandler(async (req, res) => ok(res, await cartService.detail(req)));

exports.cartAdd = asyncHandler(async (req, res) => {
  const { productId, qty } = req.validated.body;
  await cartService.add(req, productId, qty);
  ok(res, await cartService.detail(req), 'Produk ditambahkan ke keranjang.', 201);
});

exports.cartUpdate = asyncHandler(async (req, res) => {
  await cartService.setQty(req, req.validated.params.id, req.validated.body.qty);
  ok(res, await cartService.detail(req), 'Jumlah diperbarui.');
});

exports.cartRemove = asyncHandler(async (req, res) => {
  cartService.remove(req, req.validated.params.id);
  ok(res, await cartService.detail(req), 'Produk dihapus dari keranjang.');
});

exports.cartClear = (req, res) => {
  cartService.clear(req);
  ok(res, { items: [], total: 0 }, 'Keranjang dikosongkan.');
};

exports.checkout = asyncHandler(async (req, res) => {
  const trxId = await transactionService.checkout(
    req.session.user,
    cartService.getCart(req),
    req.validated.body.paid
  );
  cartService.clear(req);
  const { trx, details } = await transactionService.getById(trxId);
  ok(res, { ...trx, details }, 'Transaksi berhasil. Stok produk telah diperbarui.', 201);
});

exports.history = asyncHandler(async (req, res) => {
  const { rows, summary } = await transactionService.list({ cashierId: req.session.user.id, limit: 50 });
  ok(res, { summary, transactions: rows });
});

exports.receipt = asyncHandler(async (req, res) => {
  const { trx, details } = await transactionService.getById(req.validated.params.id, {
    cashierId: req.session.user.id,
  });
  ok(res, { ...trx, details });
});
