const asyncHandler = require('../../utils/asyncHandler');
const authService = require('../../services/authService');

exports.register = asyncHandler(async (req, res) => {
  const id = await authService.register(req.validated.body);
  const { name, username } = req.validated.body;
  res.status(201).json({
    success: true,
    message: 'Pendaftaran berhasil. Silakan login.',
    data: { id, name, username, role: 'kasir' },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.validated.body;
  const user = await authService.login(username, password);
  req.session.regenerate((err) => {
    if (err) throw err;
    req.session.user = user;
    res.json({ success: true, message: 'Login berhasil.', data: user });
  });
});

exports.me = (req, res) => res.json({ success: true, data: req.session.user });

exports.logout = (req, res) => {
  req.session.destroy(() => res.json({ success: true, message: 'Logout berhasil.' }));
};
