const AppError = require('../utils/AppError');
const backUrl = require('../utils/back');

const messages = {
  'any.required': '{{#label}} wajib diisi',
  'string.empty': '{{#label}} tidak boleh kosong',
  'string.base': '{{#label}} harus berupa teks',
  'string.min': '{{#label}} minimal {{#limit}} karakter',
  'string.max': '{{#label}} maksimal {{#limit}} karakter',
  'string.alphanum': '{{#label}} hanya boleh berisi huruf dan angka',
  'string.pattern.base': '{{#label}} format tidak valid',
  'number.base': '{{#label}} harus berupa angka',
  'number.integer': '{{#label}} harus berupa bilangan bulat',
  'number.min': '{{#label}} minimal {{#limit}}',
  'number.max': '{{#label}} maksimal {{#limit}}',
  'number.positive': '{{#label}} harus lebih dari 0',
  'any.only': '{{#label}} tidak sesuai',
  'date.base': '{{#label}} harus berupa tanggal yang valid',
};

/**
 * Validasi req[source] dengan skema Joi SEBELUM menyentuh controller/database.
 * Hasil tervalidasi tersedia di req.validated[source].
 * - source 'body'  : gagal -> flash alert + redirect kembali ke form (input lama dipertahankan)
 * - source lainnya : gagal -> error 400 ke error handler
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source] || {}, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
    messages,
  });

  if (error) {
    const msgs = error.details.map((d) => d.message);
    if (source === 'body') {
      const old = { ...req.body };
      delete old.password;
      delete old.confirmPassword;
      req.session.flash = { type: 'danger', messages: msgs };
      req.session.old = old;
      return res.redirect(backUrl(req, req.originalUrl));
    }
    return next(new AppError(msgs.join('; '), 400));
  }

  req.validated = req.validated || {};
  req.validated[source] = value;
  return next();
};

module.exports = validate;
module.exports.messages = messages;
