const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, extractToken } = require('../middleware/authMiddleware');
const { generateToken, revokeToken } = require('../utils/tokenUtils');

const router = express.Router();

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const getExpiresAt = (token) => {
  const decoded = jwt.decode(token);
  return decoded && decoded.exp ? decoded.exp * 1000 : null;
};

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const assignedRole = role === 'admin' ? 'admin' : 'user';
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      expiresAt: getExpiresAt(token),
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      expiresAt: getExpiresAt(token),
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  const token = extractToken(req);
  if (token) {
    revokeToken(token);
  }
  return res.status(200).json({ message: 'Logged out successfully.' });
});

// GET /api/auth/me (protected)
router.get('/me', protect, (req, res) => {
  return res.status(200).json({
    user: formatUser(req.user),
    tokenExpiresAt: req.tokenExp,
  });
});

// GET /api/auth/dashboard (protected)
router.get('/dashboard', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    const totalSpent = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    const payload = {
      user: formatUser(req.user),
      tokenExpiresAt: req.tokenExp,
      stats: {
        orderCount: orders.length,
        totalSpent: Number(totalSpent.toFixed(2)),
      },
      recentOrders: orders.slice(0, 5),
    };

    if (req.user.role === 'admin') {
      const [totalUsers, totalOrders, totalProducts] = await Promise.all([
        User.countDocuments(),
        Order.countDocuments(),
        Product.countDocuments(),
      ]);
      payload.adminSummary = { totalUsers, totalOrders, totalProducts };
    }

    return res.status(200).json(payload);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
