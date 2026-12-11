const Joi = require('joi');

exports.idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required().label('ID'),
});

exports.transactionFilterSchema = Joi.object({
  from: Joi.date().iso().empty('').optional().label('Tanggal awal'),
  to: Joi.date().iso().empty('').optional().label('Tanggal akhir')
    .when('from', { is: Joi.exist(), then: Joi.date().min(Joi.ref('from')) })
    .messages({ 'date.min': 'Tanggal akhir tidak boleh sebelum tanggal awal' }),
});
