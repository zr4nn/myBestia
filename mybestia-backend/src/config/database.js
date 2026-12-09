import mysql from 'mysql2/promise';
import 'dotenv/config';

const isSSL = process.env.DB_SSL === 'true' || process.env.MYSQL_SSL === 'true';

const pool = mysql.createPool({
  // Mendukung variabel custom (DB_*) maupun variabel bawaan Railway (MYSQL*)
  host: process.env.DB_HOST || process.env.MYSQLHOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
  user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
  password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? '',
  database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'db_mybestia',

  // Wajib untuk Aiven / MySQL Cloud yang mewajibkan SSL
  ...(isSSL && {
    ssl: {
      rejectUnauthorized: false,
    },
  }),

  // Menjaga waktu makan & ganti substrate tetap konsisten di WIB (+07:00)
  timezone: '+07:00',
  dateStrings: false,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Cek koneksi awal saat server menyala (memudahkan debugging di log Railway)
pool
  .getConnection()
  .then((conn) => {
    console.log('MySQL terhubung dengan sukses!');
    conn.release();
  })
  .catch((err) => {
    console.error('Gagal terhubung ke MySQL:', err.message);
  });

export default pool;