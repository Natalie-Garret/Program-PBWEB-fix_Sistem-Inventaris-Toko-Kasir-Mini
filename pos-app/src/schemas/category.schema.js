const Joi = require('joi');

exports.categorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().label('Nama kategori'),
});
