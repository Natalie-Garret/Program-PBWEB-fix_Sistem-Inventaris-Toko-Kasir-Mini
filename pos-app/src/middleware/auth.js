const AppError = require('../utils/AppError');

function requireLogin(req, res, next) {
  if (req.session.user) return next();
  req.session.flash = { type: 'warning', messages: ['Silakan login terlebih dahulu.'] };
  return res.redirect('/login');
}

// RBAC: hanya role yang diizinkan yang boleh lewat
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return requireLogin(req, res, next);
    if (!roles.includes(req.session.user.role)) {
      return next(new AppError('Anda tidak memiliki hak akses ke halaman ini.', 403));
    }
    return next();
  };
}

function redirectIfAuth(req, res, next) {
  if (!req.session.user) return next();
  return res.redirect(req.session.user.role === 'admin' ? '/admin' : '/kasir');
}

module.exports = { requireLogin, requireRole, redirectIfAuth };
