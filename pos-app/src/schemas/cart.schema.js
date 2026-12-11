const Joi = require('joi');

exports.cartAddSchema = Joi.object({
  productId: Joi.number().integer().positive().required().empty('').label('Produk'),
  qty: Joi.number().integer().min(1).max(10000).required().empty('').label('Jumlah'),
});

exports.cartUpdateSchema = Joi.object({
  qty: Joi.number().integer().min(1).max(10000).required().empty('').label('Jumlah'),
});

exports.checkoutSchema = Joi.object({
  paid: Joi.number().integer().min(0).max(1000000000).required().empty('').label('Uang dibayar'),
});
