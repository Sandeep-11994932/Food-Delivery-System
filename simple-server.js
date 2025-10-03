import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Health endpoint
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// API routes (simplified)
app.get('/api/restaurants', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Sushi Place',
      description: 'Fresh sushi and sashimi',
      imageUrl: '/images/sushi.jpg',
      rating: 4.7,
      deliveryFee: 299,
      ETAminutes: 30
    },
    {
      id: 2,
      name: 'Pasta Corner',
      description: 'Italian comfort food',
      imageUrl: '/images/pasta.jpg',
      rating: 4.5,
      deliveryFee: 199,
      ETAminutes: 25
    }
  ]);
});

app.get('/api/menu', (req, res) => {
  res.json([
    {
      id: 1,
      restaurantId: 1,
      name: 'Salmon Nigiri',
      description: '2 pieces',
      priceCents: 700,
      imageUrl: null,
      category: 'Sushi'
    },
    {
      id: 2,
      restaurantId: 1,
      name: 'Tuna Roll',
      description: '6 pieces',
      priceCents: 900,
      imageUrl: null,
      category: 'Rolls'
    }
  ]);
});

app.get('/api/menu/by-restaurant/:restaurantId', (req, res) => {
  const restaurantId = parseInt(req.params.restaurantId);
  const menu = [
    {
      id: 1,
      restaurantId: 1,
      name: 'Salmon Nigiri',
      description: '2 pieces',
      priceCents: 700,
      imageUrl: null,
      category: 'Sushi'
    },
    {
      id: 2,
      restaurantId: 1,
      name: 'Tuna Roll',
      description: '6 pieces',
      priceCents: 900,
      imageUrl: null,
      category: 'Rolls'
    }
  ].filter(item => item.restaurantId === restaurantId);
  res.json(menu);
});

// Cart endpoints
app.get('/api/cart', (req, res) => {
  res.json({ items: [], totalCents: 0 });
});

app.post('/api/cart/add', (req, res) => {
  res.json({ ok: true });
});

app.post('/api/cart/update', (req, res) => {
  res.json({ ok: true });
});

app.post('/api/cart/clear', (req, res) => {
  res.json({ ok: true });
});

// Orders endpoints
app.get('/api/orders', (req, res) => {
  res.json([]);
});

app.post('/api/orders/checkout', (req, res) => {
  res.json({ orderId: Math.floor(Math.random() * 10000) });
});

// Serve static files
const frontendDir = path.join(__dirname, 'public');
app.use(express.static(frontendDir));

// Serve index.html for all other routes
app.use((req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

const port = process.env.PORT || 5174;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
