import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pool from './db.js';
import authRoutes from './routes/auth.js';
import debtRoutes from './routes/debts.js';
import referenceRoutes from './routes/reference.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'db_unavailable' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/debts', debtRoutes);
app.use('/api/reference', referenceRoutes);

// Централизованная обработка ошибок
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

// Применяем схему БД при старте (идемпотентно)
async function migrate() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await pool.query(sql);
}

const PORT = Number(process.env.PORT || 4000);

migrate()
  .then(() => app.listen(PORT, () => console.log(`API на порту ${PORT}`)))
  .catch((err) => {
    console.error('Не удалось применить миграции', err);
    process.exit(1);
  });

export default app;
