import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import animalRoutes from './routes/animalRoutes.js';

const app = express();
const PORT = process.env.PORT || 8000;

// Mendukung localhost dan domain Vercel (serta multiple origin jika dipisah koma)
const rawOrigins = process.env.FRONTEND_URL || 'http://localhost:5173';
const allowedOrigins = rawOrigins
  .split(',')
  .map((url) => url.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      // Izinkan request tanpa origin (misal curl / healthcheck Railway) atau yang cocok dengan allowedOrigins
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} tidak diizinkan oleh CORS`));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Endpoint root & health check untuk memastikan server Railway aktif
app.get('/', (req, res) => {
  res.json({
    app: 'MyBestia REST API',
    status: 'running',
    endpoints: {
      animals: '/api/animals',
    },
  });
});

// Route utama data hewan & log perawatan
app.use('/api/animals', animalRoutes);

// Handler jika route tidak ditemukan (404)
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server MyBestia berjalan di port ${PORT}`);
});