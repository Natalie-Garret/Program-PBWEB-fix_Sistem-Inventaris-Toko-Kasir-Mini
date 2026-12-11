// Mengembalikan path halaman sebelumnya (hanya same-origin) atau fallback.
module.exports = function backUrl(req, fallback = '/') {
  const ref = req.get('Referer');
  if (ref) {
    try {
      const u = new URL(ref);
      if (u.host === req.get('host')) return u.pathname + u.search;
    } catch (_) { /* abaikan */ }
  }
  return fallback;
};
