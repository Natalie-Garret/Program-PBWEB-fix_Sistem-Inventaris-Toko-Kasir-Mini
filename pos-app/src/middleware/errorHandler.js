const AppError = require('../utils/AppError');
const backUrl = require('../utils/back');

function notFound(req, res, next) {
  next(new AppError('Halaman tidak ditemukan.', 404));
}

// Error handler terpusat
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  // Pelanggaran constraint UNIQUE dari MySQL
  if (err && err.code === 'ER_DUP_ENTRY') {
    error = new AppError('Data sudah ada: nilai unik (mis. SKU, nama, atau username) telah digunakan.', 409);
  }
  // Nilai di luar jangkauan (mis. stok UNSIGNED negatif)
  if (err && err.code === 'ER_WARN_DATA_OUT_OF_RANGE') {
    error = new AppError('Nilai di luar jangkauan yang diizinkan.', 400);
  }

  const isApp = error instanceof AppError;
  const status = isApp ? error.status : 500;
  if (!isApp) console.error(err);

  // Kegagalan bisnis pada form POST -> kembali ke halaman sebelumnya dengan alert
  if (isApp && req.method === 'POST' && [400, 409, 422].includes(status) && req.session) {
    req.session.flash = { type: 'danger', messages: [error.message] };
    return res.redirect(backUrl(req, '/'));
  }

  const message = isApp ? error.message : 'Terjadi kesalahan pada server.';
  return res.status(status).render('error', { title: `Error ${status}`, status, message });
}

module.exports = { notFound, errorHandler };
