const asyncHandler = require('../utils/asyncHandler');
const categoryService = require('../services/categoryService');

const ok = (req, msg) => { req.session.flash = { type: 'success', messages: [msg] }; };

exports.index = asyncHandler(async (req, res) => {
  const categories = await categoryService.list();
  res.render('admin/categories/index', { title: 'Kategori Produk', categories });
});

exports.showCreate = (req, res) =>
  res.render('admin/categories/form', { title: 'Tambah Kategori', category: { name: '', ...res.locals.old }, action: '/admin/categories/new' });

exports.create = asyncHandler(async (req, res) => {
  await categoryService.create(req.validated.body);
  ok(req, 'Kategori berhasil ditambahkan.');
  res.redirect('/admin/categories');
});

exports.showEdit = asyncHandler(async (req, res) => {
  const category = await categoryService.findById(req.validated.params.id);
  res.render('admin/categories/form', {
    title: 'Edit Kategori',
    category: { ...category, ...res.locals.old },
    action: `/admin/categories/${category.id}/edit`,
  });
});

exports.update = asyncHandler(async (req, res) => {
  await categoryService.update(req.validated.params.id, req.validated.body);
  ok(req, 'Kategori berhasil diperbarui.');
  res.redirect('/admin/categories');
});

exports.remove = asyncHandler(async (req, res) => {
  await categoryService.remove(req.validated.params.id);
  ok(req, 'Kategori dihapus. Produk terkait menjadi tanpa kategori.');
  res.redirect('/admin/categories');
});
