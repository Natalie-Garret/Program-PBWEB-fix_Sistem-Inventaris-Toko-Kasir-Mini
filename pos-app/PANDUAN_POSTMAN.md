# Panduan Demo REST API dengan Postman
**Toko Mini POS — Sistem Inventaris Toko & Kasir Mini**

Semua endpoint ada di prefix `/api` dan mengembalikan **JSON**. API ini memakai ulang Service, skema Joi, dan RBAC yang sama dengan aplikasi web, jadi aturan bisnisnya identik. Hanya lapisan Route/Controller/Middleware yang ditambah untuk JSON.

## 1. Persiapan (sekali saja)

1. Aktifkan MySQL, lalu di folder proyek jalankan `npm install` (jika belum).
2. Jalankan `node migrate.js`, lalu `npm start`. Pastikan muncul `Toko Mini POS berjalan di http://localhost:3000`.
3. Buka Postman, klik **Import**, lalu pilih dua file dari folder `postman/`:
   - `TokoMiniPOS.postman_collection.json`
   - `TokoMiniPOS.postman_environment.json`
4. Pojok kanan atas Postman: pilih environment **Toko Mini POS - Local**.
5. Postman menyimpan cookie sesi otomatis (Cookie Jar). Tidak perlu mengatur token manual.

## 2. Autentikasi di REST API

API memakai **session cookie** (`connect.sid`), sama seperti aplikasi web.
- `POST /api/auth/login` membuat sesi, lalu Postman menyimpan cookie-nya.
- Request berikutnya mengirim cookie itu otomatis.
- `POST /api/auth/logout` menghancurkan sesi.

## 3. Daftar Endpoint

| Kelompok | Method & Path | Role | Keterangan |
|---|---|---|---|
| Auth | `POST /api/auth/register` | publik | Daftar akun (selalu role kasir) |
| Auth | `POST /api/auth/login` | publik | Login, membuat sesi |
| Auth | `GET /api/auth/me` | login | Identitas pengguna aktif |
| Auth | `POST /api/auth/logout` | login | Logout |
| Admin | `GET /api/admin/dashboard` | admin | Ringkasan & stok menipis |
| Admin | `GET/POST /api/admin/categories` | admin | Daftar / tambah kategori |
| Admin | `GET/PUT/DELETE /api/admin/categories/:id` | admin | Detail / ubah / hapus kategori |
| Admin | `GET/POST /api/admin/products` | admin | Daftar (`?q=`, `?categoryId=`) / tambah produk |
| Admin | `GET/PUT/DELETE /api/admin/products/:id` | admin | Detail / ubah / hapus produk |
| Admin | `GET /api/admin/transactions` | admin | Log transaksi (`?from=&to=`) |
| Admin | `GET /api/admin/transactions/:id` | admin | Detail transaksi |
| Kasir | `GET /api/kasir/products` | kasir | Daftar produk (`?q=`) |
| Kasir | `GET /api/kasir/cart` | kasir | Lihat keranjang |
| Kasir | `POST /api/kasir/cart` | kasir | Tambah ke keranjang `{productId, qty}` |
| Kasir | `PUT /api/kasir/cart/:id` | kasir | Ubah jumlah `{qty}` |
| Kasir | `DELETE /api/kasir/cart/:id` / `DELETE /api/kasir/cart` | kasir | Hapus item / kosongkan |
| Kasir | `POST /api/kasir/checkout` | kasir | Checkout `{paid}`, stok berkurang |
| Kasir | `GET /api/kasir/transactions` | kasir | Riwayat transaksi sendiri |
| Kasir | `GET /api/kasir/transactions/:id` | kasir | Nota/struk |

**Format respons**
- Sukses: `{ "success": true, "message": "...", "data": ... }`
- Gagal: `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`

**Kode status:** `200` OK, `201` Created, `400` validasi Joi / aturan bisnis, `401` belum login, `403` role salah, `404` tidak ditemukan, `409` data unik duplikat (SKU/username).

## 4. Skenario Demo Step by Step (±10 menit)

Buka collection **Toko Mini POS - REST API**. Klik request, lalu **Send**. Tiap request punya tab **Test Results** yang berisi PASS/FAIL otomatis. Jalankan berurutan A → B → C → D.

### Folder A. Autentikasi & Validasi Joi
| # | Request | Yang ditunjukkan |
|---|---|---|
| 1 | Register Kasir (valid) | `201`; role otomatis `kasir`; password tidak dikembalikan |
| 2 | Register kosong | `400`; daftar `errors` per field (validasi Joi) |
| 3 | Konfirmasi password beda | `400`; "Konfirmasi password tidak sama dengan password" |
| 4 | Username sudah dipakai | `409` |
| 5 | Login kosong | `400`; "Username tidak boleh kosong" dan "Password tidak boleh kosong" |
| 6 | Password salah | `400`; pesan tidak membocorkan apakah username ada |

### Folder B. Admin Toko
| # | Request | Yang ditunjukkan |
|---|---|---|
| 7 | **Login Admin** | `200`. Buka tab **Cookies** → ada `connect.sid` (bukti sesi) |
| 8–9 | `/auth/me`, Dashboard | Identitas & ringkasan |
| 10–13 | Kategori: tambah, kosong (400), daftar, ubah | CRUD kategori; ID tersimpan otomatis ke variabel |
| 14 | Tambah Produk | `201`; ID produk tersimpan ke `{{productId}}` |
| 15–16 | Produk kosong / harga huruf & stok -5 | `400`; "Harga harus berupa angka", "Stok minimal 0" |
| 17 | SKU duplikat | `409`; constraint UNIQUE MySQL |
| 18–21 | Daftar, cari `?q=`, detail, ubah stok | READ & UPDATE |
| 22–23 | ID tidak ada / bukan angka | `404` / `400` |
| 24 | Log Transaksi | Ringkasan pendapatan |
| 25 | **Admin akses endpoint Kasir** | `403` (RBAC) |
| 26–27 | Logout, lalu akses Admin | `401` (sesi hilang) |

### Folder C. Kasir
| # | Request | Yang ditunjukkan |
|---|---|---|
| 28 | **Login Kasir** | Cookie diganti ke sesi kasir |
| 29 | **Kasir akses endpoint Admin** | `403` (RBAC) |
| 30 | Daftar produk kasir | Stok awal produk demo dicatat |
| 31–34 | Keranjang: tambah, lebihi stok (400), ubah qty, lihat | Total dihitung server dari harga database |
| 35–36 | Checkout uang kosong / kurang | `400` |
| 37 | **Checkout berhasil** | `201`; invoice, total, kembalian |
| 38 | **Cek stok berkurang** | Stok turun 3 otomatis |
| 39–40 | Keranjang kosong, checkout kosong | Keranjang dikosongkan, checkout kosong `400` |
| 41–42 | Nota & Riwayat | Struk lengkap dengan detail item |
| 43 | Logout Kasir | |

### Folder D. Integritas Foreign Key
| # | Request | Yang ditunjukkan |
|---|---|---|
| 44 | Login Admin | |
| 45–46 | Hapus Produk, hapus Kategori | `200` |
| 47 | **Nota tetap ada** | Detail transaksi tetap utuh (ON DELETE SET NULL + snapshot nama/harga) |
| 48 | Logout | |

## 5. Menjalankan Semua Sekaligus (Collection Runner)

1. Klik kanan collection → **Run collection** → **Run Toko Mini POS - REST API**.
2. Hasil: **48 request, 149 assertion, semuanya PASS**. Cocok untuk satu slide "ringkasan pengujian".
3. Collection aman dijalankan berulang: SKU, username, dan nama kategori dibuat unik otomatis.

Via terminal (opsional): `npm i -g newman` lalu
`newman run postman/TokoMiniPOS.postman_collection.json -e postman/TokoMiniPOS.postman_environment.json`

## 6. Tips Presentasi

- Jalankan `node migrate.js` sebelum presentasi supaya data awal bersih.
- Urutan cerita: login → CRUD → validasi → RBAC (`403`) → checkout → stok berkurang. Tampilkan juga halaman web (Admin → Stok Produk) sebelum dan sesudah checkout untuk membuktikan API dan web memakai database yang sama.
- Tab **Body** menunjukkan JSON yang dikirim, tab **Test Results** menunjukkan PASS hijau, dan tab **Cookies** menunjukkan sesi.
- Jika sesi kedaluwarsa atau berantakan: buka **Cookies** (di bawah tombol Send) → hapus `localhost` → jalankan ulang dari folder yang diinginkan.
- Jika request 7 dan 28 menampilkan "Could not send request": pastikan `npm start` masih berjalan dan environment dipilih.

## 7. Tambahan untuk Laporan (usulan Bab III)

Tambahkan subbab **"Pengujian REST API dengan Postman"**: screenshot request 7, 15–17, 25, 29, 37, 38, 47, dan hasil Collection Runner (48/149 PASS).

## 8. File yang Ditambahkan ke Proyek

```
src/routes/apiRoutes.js                      # routing /api
src/controllers/api/{auth,admin,cashier}ApiController.js
src/middleware/apiAuth.js                    # 401/403 dalam JSON
src/middleware/validateApi.js                # Joi -> JSON 400 (skema sama dengan web)
src/middleware/apiErrorHandler.js            # error handler JSON
app.js                                       # +1 baris: app.use('/api', express.json(), ...)
postman/                                     # collection + environment
```
