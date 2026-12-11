const AppError = require('../utils/AppError');

function apiNotFound(req, res, next) {
  next(new AppError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`, 404));
}

// Error handler terpusat untuk REST API -> selalu JSON
// eslint-disable-next-line no-unused-vars
function apiErrorHandler(err, req, res, next) {
  let error = err;
  if (err && err.type === 'entity.parse.failed') error = new AppError('Body JSON tidak valid.', 400);
  if (err && err.code === 'ER_DUP_ENTRY') {
    error = new AppError('Data sudah ada: nilai unik (mis. SKU, nama, atau username) telah digunakan.', 409);
  }
  if (err && err.code === 'ER_WARN_DATA_OUT_OF_RANGE') error = new AppError('Nilai di luar jangkauan yang diizinkan.', 400);

  const isApp = error instanceof AppError;
  const status = isApp ? error.status : 500;
  if (!isApp) console.error(err);

  const body = { success: false, message: isApp ? error.message : 'Terjadi kesalahan pada server.' };
  if (isApp && error.details) body.errors = error.details;
  return res.status(status).json(body);
}

module.exports = { apiNotFound, apiErrorHandler };
