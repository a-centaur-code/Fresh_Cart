import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { initSocket } from './socket.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, service: 'fruits-veggies-api' })
);

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error formatter
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'CastError')
    return res.status(400).json({ message: 'Invalid id format' });
  if (err.name === 'ValidationError')
    return res.status(400).json({
      message: Object.values(err.errors).map((e) => e.message).join(', '),
    });
  if (err.code === 11000)
    return res.status(409).json({ message: 'Duplicate value' });
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    // Wrap Express in a Node HTTP server so Socket.IO can share the port
    const server = http.createServer(app);
    initSocket(server);
    server.listen(PORT, () =>
      console.log(`🚀 API + Socket.IO → http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error('❌ DB connection failed:', err.message);
    process.exit(1);
  });
