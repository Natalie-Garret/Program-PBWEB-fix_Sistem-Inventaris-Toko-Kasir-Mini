# Toko Mini POS — Sistem Inventaris Toko & Kasir Mini (Soal 1)

Proyek Akhir Pemrograman Web & Manajemen Basis Data.
Stack: Node.js, Express.js, MySQL (`mysql2/promise` + Connection Pool), EJS + Bootstrap, bcrypt, express-session, Joi.

## Cara Menjalankan
1. Pastikan MySQL/MariaDB aktif.
2. `npm install`
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial DB dan `SESSION_SECRET`.
4. `node migrate.js`  (DROP + CREATE tabel + seed data)
5. `npm start` lalu buka http://localhost:3000

Akun seed: **admin / admin123** (Admin), **kasir / kasir123** (Kasir).
Pendaftaran publik (`/register`) selalu membuat akun role Kasir.

## Struktur Folder (pemisahan layer)
```
app.js                      entry point, session, flash, error handler
migrate.js                  skrip migrasi + seed
src/config/db.js            connection pool
src/routes/                 Routing (auth, admin, kasir)
src/controllers/            Controller (tipis: request -> service -> response)
src/services/               Service (logika bisnis + query parameterized)
src/middleware/             auth (RBAC), validate (Joi), errorHandler (terpusat)
src/schemas/                Schema validasi Joi
src/views/                  View EJS (Bootstrap)
```

## Pemenuhan Kriteria Kelulusan
| Kriteria | Implementasi |
|---|---|
| Autentikasi bcrypt | `authService.js` (`bcrypt.hash` saat register, `bcrypt.compare` saat login) |
| RBAC | `middleware/auth.js` `requireRole`, dipasang di `adminRoutes` & `cashierRoutes`; menu navbar dibedakan per role |
| Foreign Key | `products.category_id` SET NULL; `transactions.cashier_id` SET NULL; `transaction_details.transaction_id` CASCADE; `transaction_details.product_id` SET NULL |
| Validasi Joi | `middleware/validate.js` + `src/schemas/*`, dijalankan sebelum controller/query |

## Catatan Desain
- Semua query memakai placeholder (`?`) -> bebas SQL injection.
- Checkout memakai DB transaction (`BEGIN` ... `COMMIT`/`ROLLBACK`) dan `SELECT ... FOR UPDATE` agar stok tidak minus saat dua kasir checkout bersamaan; harga diambil dari DB, bukan dari input klien.
- `transaction_details` menyimpan snapshot `product_name` & `price`, dan `transactions` menyimpan `cashier_name`, sehingga riwayat tetap utuh walau produk/kasir dihapus.
- Form memakai `novalidate` agar penolakan server-side Joi (form kosong) dapat didemonstrasikan di Bab III.

## ERD
```mermaid
erDiagram
  users ||--o{ transactions : "melayani (SET NULL)"
  categories ||--o{ products : "mengelompokkan (SET NULL)"
  transactions ||--|{ transaction_details : "memiliki (CASCADE)"
  products ||--o{ transaction_details : "terjual (SET NULL)"
  users { int id PK  string username UK  string password_hash  enum role }
  categories { int id PK  string name UK }
  products { int id PK  int category_id FK  string sku UK  string name  int price  int stock }
  transactions { int id PK  string invoice_no UK  int cashier_id FK  int total  int paid  int change_amount }
  transaction_details { int id PK  int transaction_id FK  int product_id FK  string product_name  int price  int qty  int subtotal }
```

## Skenario Uji (Bab III)
1. Login Admin -> tambah kategori/produk; kirim form kosong -> muncul alert Joi.
2. Login Kasir -> tambah produk ke keranjang -> checkout -> cetak nota; stok berkurang.
3. Kasir membuka `/admin` -> 403 (RBAC). Admin membuka `/kasir` -> 403.
4. Cek tabel `users`: kolom `password_hash` berisi hash bcrypt.

## REST API & Postman
Selain antarmuka web, tersedia REST API JSON di prefix `/api`.
Impor `postman/TokoMiniPOS.postman_collection.json` dan `postman/TokoMiniPOS.postman_environment.json` ke Postman.
Panduan lengkap demo: lihat [PANDUAN_POSTMAN.md](PANDUAN_POSTMAN.md).
