// Membungkus controller async agar error diteruskan ke error handler terpusat.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
