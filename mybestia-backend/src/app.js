import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import animalRoutes from './routes/animalRoutes.js';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
}));
app.use(express.json());

app.use('/api/animals', animalRoutes);

app.listen(PORT, () => {
  console.log(`Server MyBestia berjalan di http://localhost:${PORT}`);
});