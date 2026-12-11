require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const { formatRupiah, formatDate } = require('./src/utils/format');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');
const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const cashierRoutes = require('./src/routes/cashierRoutes');
const apiRoutes = require('./src/routes/apiRoutes');
const { apiNotFound, apiErrorHandler } = require('./src/middleware/apiErrorHandler');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.get('/favicon.ico', (req, res) => res.status(204).end());
app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-ubah-di-production',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 },
  })
);

// Variabel global untuk view + flash message sekali-tampil
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  res.locals.old = req.session.old || {};
  res.locals.currentPath = req.path;
  res.locals.formatRupiah = formatRupiah;
  res.locals.formatDate = formatDate;
  delete req.session.flash;
  delete req.session.old;
  next();
});

app.get('/', (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  return res.redirect(req.session.user.role === 'admin' ? '/admin' : '/kasir');
});

// REST API (JSON) — dipakai oleh Postman; memakai ulang Service, Joi & session yang sama
app.use('/api', express.json(), apiRoutes, apiNotFound, apiErrorHandler);

app.use('/', authRoutes);
app.use('/admin', adminRoutes);
app.use('/kasir', cashierRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Toko Mini POS berjalan di http://localhost:${PORT}`));
