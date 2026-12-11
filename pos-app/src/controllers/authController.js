const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

exports.showLogin = (req, res) => res.render('auth/login', { title: 'Login' });
exports.showRegister = (req, res) => res.render('auth/register', { title: 'Daftar Akun Kasir' });

exports.register = asyncHandler(async (req, res) => {
  await authService.register(req.validated.body);
  req.session.flash = { type: 'success', messages: ['Pendaftaran berhasil. Silakan login.'] };
  res.redirect('/login');
});

exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.validated.body;
  const user = await authService.login(username, password);
  // regenerate = cegah session fixation
  req.session.regenerate((err) => {
    if (err) throw err;
    req.session.user = user;
    res.redirect(user.role === 'admin' ? '/admin' : '/kasir');
  });
});

exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
};
