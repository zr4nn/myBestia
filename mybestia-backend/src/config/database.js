import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool
  .connect()
  .then((client) => {
    console.log('Supabase PostgreSQL terhubung dengan sukses!');
    client.release();
  })
  .catch((err) => {
    console.error('Gagal terhubung ke Supabase:', err.message);
  });

export default pool;