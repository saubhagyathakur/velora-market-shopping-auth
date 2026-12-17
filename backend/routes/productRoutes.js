const express = require('express');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/products (public)
router.get('/', async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ products });
  } catch (err) {
    next(err);
  }
});

// POST /api/products (protected + admin authorization)
router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { name, description, price, category, image, stock } = req.body;
    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Name, description, price, and category are required.' });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      category,
      image:
        image && image.trim()
          ? image.trim()
          : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
      stock: stock !== undefined ? Number(stock) : 20,
    });

    return res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id (protected + admin authorization)
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    return res.status(200).json({ message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
