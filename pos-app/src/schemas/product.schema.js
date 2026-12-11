const Joi = require('joi');

exports.productSchema = Joi.object({
  sku: Joi.string().trim().uppercase().pattern(/^[A-Z0-9-]+$/).min(3).max(30).required().label('SKU'),
  name: Joi.string().trim().min(2).max(150).required().label('Nama produk'),
  categoryId: Joi.number().integer().positive().empty('').allow(null).label('Kategori'),
  price: Joi.number().integer().min(0).max(100000000).required().empty('').label('Harga'),
  stock: Joi.number().integer().min(0).max(1000000).required().empty('').label('Stok'),
});

exports.productQuerySchema = Joi.object({
  q: Joi.string().trim().max(50).allow('').optional().label('Kata kunci'),
  categoryId: Joi.number().integer().positive().empty('').optional().label('Kategori'),
});
