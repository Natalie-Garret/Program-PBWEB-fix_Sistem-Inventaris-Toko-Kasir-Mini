const router = require('express').Router();
const { requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/cashierController');
const { productQuerySchema } = require('../schemas/product.schema');
const { cartAddSchema, cartUpdateSchema, checkoutSchema } = require('../schemas/cart.schema');
const { idParamSchema } = require('../schemas/common.schema');

// Seluruh route di bawah /kasir hanya untuk role 'kasir'
router.use(requireRole('kasir'));

router.get('/', validate(productQuerySchema, 'query'), ctrl.pos);
router.post('/cart/add', validate(cartAddSchema), ctrl.addToCart);
router.post('/cart/clear', ctrl.clearCart);
router.post('/cart/:id/update', validate(idParamSchema, 'params'), validate(cartUpdateSchema), ctrl.updateCart);
router.post('/cart/:id/remove', validate(idParamSchema, 'params'), ctrl.removeFromCart);
router.post('/checkout', validate(checkoutSchema), ctrl.checkout);
router.get('/history', ctrl.history);
router.get('/receipt/:id', validate(idParamSchema, 'params'), ctrl.receipt);

module.exports = router;
