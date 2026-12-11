const AppError = require('../utils/AppError');
const { messages } = require('./validate');

/**
 * Versi REST API dari middleware validate: skema Joi yang SAMA dipakai ulang,
 * tetapi kegagalan dikembalikan sebagai JSON 400 (bukan redirect ke form).
 * Hasil tervalidasi tersedia di req.validated[source].
 */
module.exports = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source] || {}, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
    messages,
    errors: { wrap: { label: false } }, // pesan JSON bersih: Username tidak boleh kosong
  });
  if (error) {
    const details = error.details.map((d) => ({ field: d.path.join('.'), message: d.message }));
    return next(new AppError('Validasi gagal', 400, details));
  }
  req.validated = req.validated || {};
  req.validated[source] = value;
  return next();
};
