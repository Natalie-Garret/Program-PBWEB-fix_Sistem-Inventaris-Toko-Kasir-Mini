const router = require('express').Router();
const ctrl = require('../controllers/authController');
const validate = require('../middleware/validate');
const { redirectIfAuth, requireLogin } = require('../middleware/auth');
const { registerSchema, loginSchema } = require('../schemas/auth.schema');

router.get('/login', redirectIfAuth, ctrl.showLogin);
router.post('/login', redirectIfAuth, validate(loginSchema), ctrl.login);
router.get('/register', redirectIfAuth, ctrl.showRegister);
router.post('/register', redirectIfAuth, validate(registerSchema), ctrl.register);
router.post('/logout', requireLogin, ctrl.logout);

module.exports = router;
