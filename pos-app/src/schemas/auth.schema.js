const Joi = require('joi');

exports.registerSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required().label('Nama lengkap'),
  username: Joi.string().trim().alphanum().min(4).max(30).required().label('Username'),
  password: Joi.string().min(6).max(72).required().label('Password'),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().label('Konfirmasi password')
    .messages({ 'any.only': 'Konfirmasi password tidak sama dengan password' }),
});

exports.loginSchema = Joi.object({
  username: Joi.string().trim().required().label('Username'),
  password: Joi.string().required().label('Password'),
});
