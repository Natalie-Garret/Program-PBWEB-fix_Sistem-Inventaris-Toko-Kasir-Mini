const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const admin = require('../controllers/adminController');
const category = require('../controllers/categoryController');
const product = require('../controllers/productController');
const { categorySchema } = require('../schemas/category.schema');
const { productSchema, productQuerySchema } = require('../schemas/product.schema');
const { idParamSchema, transactionFilterSchema } = require('../schemas/common.schema');

// Seluruh route di bawah /admin hanya untuk role 'admin'
router.use(requireRole('admin'));

router.get('/', admin.dashboard);

// Kategori
router.get('/categories', category.index);
router.get('/categories/new', category.showCreate);
router.post('/categories/new', validate(categorySchema), category.create);
router.get('/categories/:id/edit', validate(idParamSchema, 'params'), category.showEdit);
router.post('/categories/:id/edit', validate(idParamSchema, 'params'), validate(categorySchema), category.update);
router.post('/categories/:id/delete', validate(idParamSchema, 'params'), category.remove);

// Produk / stok
router.get('/products', validate(productQuerySchema, 'query'), product.index);
router.get('/products/new', product.showCreate);
router.post('/products/new', validate(productSchema), product.create);
router.get('/products/:id/edit', validate(idParamSchema, 'params'), product.showEdit);
router.post('/products/:id/edit', validate(idParamSchema, 'params'), validate(productSchema), product.update);
router.post('/products/:id/delete', validate(idParamSchema, 'params'), product.remove);

// Log transaksi
router.get('/transactions', validate(transactionFilterSchema, 'query'), admin.transactions);
router.get('/transactions/:id', validate(idParamSchema, 'params'), admin.transactionDetail);

module.exports = router;
