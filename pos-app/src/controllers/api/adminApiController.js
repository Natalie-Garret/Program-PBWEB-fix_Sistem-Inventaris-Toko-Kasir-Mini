const asyncHandler = require('../../utils/asyncHandler');
const categoryService = require('../../services/categoryService');
const productService = require('../../services/productService');
const transactionService = require('../../services/transactionService');

const ok = (res, data, message, status = 200) => {
  const body = { success: true };
  if (message) body.message = message;
  if (data !== undefined) body.data = data;
  return res.status(status).json(body);
};

// ---------- Dashboard ----------
exports.dashboard = asyncHandler(async (req, res) => {
  const [today, overall, lowStock, products] = await Promise.all([
    transactionService.todaySummary(),
    transactionService.list(),
    productService.lowStock(5),
    productService.list(),
  ]);
  ok(res, { today, overall: overall.summary, lowStock, productCount: products.length });
});

// ---------- Kategori ----------
exports.categoryList = asyncHandler(async (req, res) => ok(res, await categoryService.list()));
exports.categoryGet = asyncHandler(async (req, res) =>
  ok(res, await categoryService.findById(req.validated.params.id)));
exports.categoryCreate = asyncHandler(async (req, res) => {
  const id = await categoryService.create(req.validated.body);
  ok(res, await categoryService.findById(id), 'Kategori berhasil ditambahkan.', 201);
});
exports.categoryUpdate = asyncHandler(async (req, res) => {
  await categoryService.update(req.validated.params.id, req.validated.body);
  ok(res, await categoryService.findById(req.validated.params.id), 'Kategori berhasil diperbarui.');
});
exports.categoryDelete = asyncHandler(async (req, res) => {
  await categoryService.remove(req.validated.params.id);
  ok(res, undefined, 'Kategori dihapus. Produk terkait menjadi tanpa kategori.');
});

// ---------- Produk ----------
exports.productList = asyncHandler(async (req, res) => ok(res, await productService.list(req.validated.query)));
exports.productGet = asyncHandler(async (req, res) =>
  ok(res, await productService.getOrFail(req.validated.params.id)));
exports.productCreate = asyncHandler(async (req, res) => {
  const id = await productService.create(req.validated.body);
  ok(res, await productService.getOrFail(id), 'Produk berhasil ditambahkan.', 201);
});
exports.productUpdate = asyncHandler(async (req, res) => {
  await productService.update(req.validated.params.id, req.validated.body);
  ok(res, await productService.getOrFail(req.validated.params.id), 'Produk berhasil diperbarui.');
});
exports.productDelete = asyncHandler(async (req, res) => {
  await productService.remove(req.validated.params.id);
  ok(res, undefined, 'Produk dihapus. Riwayat transaksi tetap tersimpan.');
});

// ---------- Log transaksi ----------
exports.transactionList = asyncHandler(async (req, res) => {
  const { rows, summary } = await transactionService.list(req.validated.query);
  ok(res, { summary, transactions: rows });
});
exports.transactionGet = asyncHandler(async (req, res) => {
  const { trx, details } = await transactionService.getById(req.validated.params.id);
  ok(res, { ...trx, details });
});
