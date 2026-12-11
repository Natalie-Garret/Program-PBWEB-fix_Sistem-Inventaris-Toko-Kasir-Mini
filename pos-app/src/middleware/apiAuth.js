const AppError = require('../utils/AppError');

// Versi REST API: 401 (belum login) dan 403 (role salah) dalam bentuk JSON.
function requireApiLogin(req, res, next) {
  if (!req.session.user) return next(new AppError('Belum login. Silakan login terlebih dahulu.', 401));
  return next();
}

function requireApiRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) return next(new AppError('Belum login. Silakan login terlebih dahulu.', 401));
    if (!roles.includes(req.session.user.role)) {
      return next(new AppError(`Akses ditolak. Endpoint ini hanya untuk role: ${roles.join(', ')}.`, 403));
    }
    return next();
  };
}

module.exports = { requireApiLogin, requireApiRole };
