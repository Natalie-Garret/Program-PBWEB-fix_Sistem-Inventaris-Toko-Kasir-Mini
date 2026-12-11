/**
 * Skrip migrasi otomatis: DROP lalu CREATE seluruh tabel relasional + seed data awal.
 * Jalankan: node migrate.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const DB_NAME = process.env.DB_NAME || 'toko_mini_pos';
if (!/^[A-Za-z0-9_]+$/.test(DB_NAME)) {
  console.error('DB_NAME hanya boleh berisi huruf, angka, dan underscore.');
  process.exit(1);
}

const DDL = [
  `CREATE TABLE users (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100) NOT NULL,
    username      VARCHAR(30)  NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('admin','kasir') NOT NULL DEFAULT 'kasir',
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_username (username)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE categories (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_categories_name (name)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE products (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id INT UNSIGNED NULL,
    sku         VARCHAR(30)  NOT NULL,
    name        VARCHAR(150) NOT NULL,
    price       INT UNSIGNED NOT NULL,
    stock       INT UNSIGNED NOT NULL DEFAULT 0,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_products_sku (sku),
    KEY idx_products_name (name),
    KEY idx_products_category (category_id),
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
      REFERENCES categories (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE transactions (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    invoice_no    VARCHAR(30)  NOT NULL,
    cashier_id    INT UNSIGNED NULL,
    cashier_name  VARCHAR(100) NOT NULL,
    total         INT UNSIGNED NOT NULL,
    paid          INT UNSIGNED NOT NULL,
    change_amount INT UNSIGNED NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_transactions_invoice (invoice_no),
    KEY idx_transactions_created (created_at),
    KEY idx_transactions_cashier (cashier_id),
    CONSTRAINT fk_transactions_cashier FOREIGN KEY (cashier_id)
      REFERENCES users (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,

  `CREATE TABLE transaction_details (
    id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    transaction_id INT UNSIGNED NOT NULL,
    product_id     INT UNSIGNED NULL,
    product_name   VARCHAR(150) NOT NULL,
    price          INT UNSIGNED NOT NULL,
    qty            INT UNSIGNED NOT NULL,
    subtotal       INT UNSIGNED NOT NULL,
    PRIMARY KEY (id),
    KEY idx_td_transaction (transaction_id),
    KEY idx_td_product (product_id),
    CONSTRAINT fk_td_transaction FOREIGN KEY (transaction_id)
      REFERENCES transactions (id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_td_product FOREIGN KEY (product_id)
      REFERENCES products (id) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.changeUser({ database: DB_NAME });

    // DROP (urutan anak -> induk)
    for (const t of ['transaction_details', 'transactions', 'products', 'categories', 'users']) {
      await conn.query(`DROP TABLE IF EXISTS \`${t}\``);
    }
    console.log('[migrate] Tabel lama di-drop.');

    for (const sql of DDL) await conn.query(sql);
    console.log('[migrate] Tabel users, categories, products, transactions, transaction_details dibuat.');

    // Seed
    const adminHash = await bcrypt.hash('admin123', 10);
    const kasirHash = await bcrypt.hash('kasir123', 10);
    await conn.query(
      'INSERT INTO users (name, username, password_hash, role) VALUES ?',
      [[
        ['Admin Toko', 'admin', adminHash, 'admin'],
        ['Kasir Satu', 'kasir', kasirHash, 'kasir'],
      ]]
    );
    await conn.query('INSERT INTO categories (name) VALUES ?', [[['Makanan'], ['Minuman'], ['Kebutuhan Rumah'], ['Alat Tulis']]]);
    await conn.query(
      'INSERT INTO products (category_id, sku, name, price, stock) VALUES ?',
      [[
        [1, 'MKN-001', 'Mie Instan Goreng', 3500, 100],
        [1, 'MKN-002', 'Roti Tawar', 15000, 20],
        [1, 'MKN-003', 'Biskuit Cokelat', 9000, 40],
        [2, 'MNM-001', 'Air Mineral 600ml', 4000, 120],
        [2, 'MNM-002', 'Teh Botol 450ml', 6000, 60],
        [2, 'MNM-003', 'Kopi Sachet', 2500, 200],
        [3, 'RMH-001', 'Sabun Cuci Piring', 12000, 30],
        [3, 'RMH-002', 'Tisu Gulung', 8000, 4],
        [4, 'ATK-001', 'Pulpen Hitam', 3000, 80],
        [4, 'ATK-002', 'Buku Tulis 38 Lembar', 5500, 50],
      ]]
    );
    console.log('[migrate] Seed selesai. Login: admin/admin123 (Admin), kasir/kasir123 (Kasir).');
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error('[migrate] GAGAL:', err.message);
  process.exit(1);
});
