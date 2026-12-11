const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/productService');
const categoryService = require('../services/categoryService');

const ok = (req, msg) => { req.session.flash = { type: 'success', messages: [msg] }; };

exports.index = asyncHandler(async (req, res) => {
  const filters = req.validated.query;
  const [products, categories] = await Promise.all([productService.list(filters), categoryService.list()]);
  res.render('admin/products/index', { title: 'Stok Produk', products, categories, filters });
});

exports.showCreate = asyncHandler(async (req, res) => {
  const categories = await categoryService.list();
  res.render('admin/products/form', {
    title: 'Tambah Produk',
    categories,
    product: { sku: '', name: '', categoryId: '', price: '', stock: '', ...res.locals.old },
    action: '/admin/products/new',
  });
});

exports.create = asyncHandler(async (req, res) => {
  await productService.create(req.validated.body);
  ok(req, 'Produk berhasil ditambahkan.');
  res.redirect('/admin/products');
});

exports.showEdit = asyncHandler(async (req, res) => {
  const [p, categories] = await Promise.all([
    productService.getOrFail(req.validated.params.id),
    categoryService.list(),
  ]);
  res.render('admin/products/form', {
    title: 'Edit Produk',
    categories,
    product: { sku: p.sku, name: p.name, categoryId: p.category_id ?? '', price: p.price, stock: p.stock, ...res.locals.old },
    action: `/admin/products/${p.id}/edit`,
  });
});

exports.update = asyncHandler(async (req, res) => {
  await productService.update(req.validated.params.id, req.validated.body);
  ok(req, 'Produk berhasil diperbarui.');
  res.redirect('/admin/products');
});

exports.remove = asyncHandler(async (req, res) => {
  await productService.remove(req.validated.params.id);
  ok(req, 'Produk dihapus. Riwayat transaksi tetap tersimpan.');
  res.redirect('/admin/products');
});
