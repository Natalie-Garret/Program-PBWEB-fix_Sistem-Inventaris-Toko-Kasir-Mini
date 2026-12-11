const asyncHandler = require('../utils/asyncHandler');
const productService = require('../services/productService');
const transactionService = require('../services/transactionService');

exports.dashboard = asyncHandler(async (req, res) => {
  const [today, all, lowStock, products] = await Promise.all([
    transactionService.todaySummary(),
    transactionService.list({ limit: 5 }),
    productService.lowStock(5),
    productService.list(),
  ]);
  const overall = await transactionService.list();
  res.render('admin/dashboard', {
    title: 'Dashboard Admin',
    today,
    overall: overall.summary,
    recent: all.rows,
    lowStock,
    productCount: products.length,
  });
});

exports.transactions = asyncHandler(async (req, res) => {
  const filters = req.validated.query;
  const { rows, summary } = await transactionService.list(filters);
  res.render('admin/transactions/index', {
    title: 'Log Transaksi',
    transactions: rows,
    summary,
    // nilai mentah untuk mengisi ulang input tanggal
    from: req.query.from || '',
    to: req.query.to || '',
  });
});

exports.transactionDetail = asyncHandler(async (req, res) => {
  const { trx, details } = await transactionService.getById(req.validated.params.id);
  res.render('receipt', { title: `Nota ${trx.invoice_no}`, trx, details, backUrl: '/admin/transactions' });
});
