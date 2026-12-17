const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/orders (protected)
router.post('/', protect, async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      if (product.stock < quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}.` });
      }

      product.stock -= quantity;
      await product.save();

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
      });
      totalAmount += product.price * quantity;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
    });

    return res.status(201).json({ message: 'Order placed successfully.', order });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my (protected)
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (protected + admin authorization)
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ orders });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
