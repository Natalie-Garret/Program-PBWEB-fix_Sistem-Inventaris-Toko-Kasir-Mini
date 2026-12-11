const router = require('express').Router();
const validate = require('../middleware/validateApi');
const { requireApiLogin, requireApiRole } = require('../middleware/apiAuth');
const auth = require('../controllers/api/authApiController');
const admin = require('../controllers/api/adminApiController');
const cashier = require('../controllers/api/cashierApiController');
const { registerSchema, loginSchema } = require('../schemas/auth.schema');
const { categorySchema } = require('../schemas/category.schema');
const { productSchema, productQuerySchema } = require('../schemas/product.schema');
const { cartAddSchema, cartUpdateSchema, checkoutSchema } = require('../schemas/cart.schema');
const { idParamSchema, transactionFilterSchema } = require('../schemas/common.schema');

const id = validate(idParamSchema, 'params');

// ===== Autentikasi (publik, kecuali /me & /logout) =====
router.post('/auth/register', validate(registerSchema), auth.register);
router.post('/auth/login', validate(loginSchema), auth.login);
router.get('/auth/me', requireApiLogin, auth.me);
router.post('/auth/logout', requireApiLogin, auth.logout);

// ===== Admin (RBAC: hanya role admin) =====
const adm = require('express').Router();
adm.use(requireApiRole('admin'));
adm.get('/dashboard', admin.dashboard);

adm.get('/categories', admin.categoryList);
adm.get('/categories/:id', id, admin.categoryGet);
adm.post('/categories', validate(categorySchema), admin.categoryCreate);
adm.put('/categories/:id', id, validate(categorySchema), admin.categoryUpdate);
adm.delete('/categories/:id', id, admin.categoryDelete);

adm.get('/products', validate(productQuerySchema, 'query'), admin.productList);
adm.get('/products/:id', id, admin.productGet);
adm.post('/products', validate(productSchema), admin.productCreate);
adm.put('/products/:id', id, validate(productSchema), admin.productUpdate);
adm.delete('/products/:id', id, admin.productDelete);

adm.get('/transactions', validate(transactionFilterSchema, 'query'), admin.transactionList);
adm.get('/transactions/:id', id, admin.transactionGet);
router.use('/admin', adm);

// ===== Kasir (RBAC: hanya role kasir) =====
const ksr = require('express').Router();
ksr.use(requireApiRole('kasir'));
ksr.get('/products', validate(productQuerySchema, 'query'), cashier.productList);
ksr.get('/cart', cashier.cartGet);
ksr.post('/cart', validate(cartAddSchema), cashier.cartAdd);
ksr.delete('/cart', cashier.cartClear);
ksr.put('/cart/:id', id, validate(cartUpdateSchema), cashier.cartUpdate);
ksr.delete('/cart/:id', id, cashier.cartRemove);
ksr.post('/checkout', validate(checkoutSchema), cashier.checkout);
ksr.get('/transactions', cashier.history);
ksr.get('/transactions/:id', id, cashier.receipt);
router.use('/kasir', ksr);

module.exports = router;
