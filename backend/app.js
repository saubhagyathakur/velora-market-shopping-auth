const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Central error handler
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const firstMessage = Object.values(err.errors)[0]?.message || 'Validation error.';
    return res.status(400).json({ message: firstMessage });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate field value.' });
  }
  return res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  });
});

module.exports = app;
