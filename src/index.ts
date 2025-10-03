import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { db } from './db.js';
import restaurantsRouter from './routes/restaurants.js';
import menuRouter from './routes/menu.js';
import cartRouter from './routes/cart.js';
import ordersRouter from './routes/orders.js';

const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get('/api/health', (_req, res) => {
  const row = db.prepare('SELECT 1 as ok').get() as { ok: number };
  res.json({ ok: row.ok === 1 });
});

// API routes
app.use('/api/restaurants', restaurantsRouter);
app.use('/api/menu', menuRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);

// Static hosting of built frontend (if present)
const frontendDir = path.join(process.cwd(), 'public');
app.use(express.static(frontendDir));

// Serve index.html for all non-API routes
app.use((req, res) => {
  if (!req.path.startsWith('/api/')) {
    res.sendFile(path.join(frontendDir, 'index.html'));
  }
});

const port = Number(process.env.PORT || 5174);
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});

