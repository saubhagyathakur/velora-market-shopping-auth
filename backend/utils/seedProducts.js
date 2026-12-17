const Product = require('../models/Product');

const INITIAL_PRODUCTS = [
  {
    name: 'Studio Wireless Headphones',
    description: 'Active noise-cancelling over-ear headphones with 35-hour battery life and spatial audio.',
    price: 189.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    stock: 24,
  },
  {
    name: 'Minimalist Mechanical Keyboard',
    description: 'Compact 75% aluminum wireless keyboard with tactile switches and warm white backlight.',
    price: 134.5,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    stock: 15,
  },
  {
    name: 'Tailored Merino Overshirt',
    description: 'Breathable heavyweight merino wool overshirt designed for everyday layering.',
    price: 98.0,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80',
    stock: 30,
  },
  {
    name: 'Urban Canvas Tote',
    description: 'Water-resistant organic cotton canvas tote with padded 15-inch laptop sleeve.',
    price: 64.0,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    stock: 40,
  },
  {
    name: 'Ceramic Pour-Over Set',
    description: 'Hand-glazed stoneware dripper and carafe engineered for clean, balanced coffee extraction.',
    price: 52.0,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    stock: 18,
  },
  {
    name: 'Chrono Matte Watch',
    description: 'Brushed stainless steel timepiece with sapphire crystal and vegetable-tanned leather strap.',
    price: 215.0,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    stock: 12,
  },
  {
    name: 'Warm Ambient Desk Lamp',
    description: 'Dimmable anodized aluminum lamp with stepless color temperature control.',
    price: 79.0,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    stock: 22,
  },
  {
    name: 'Everyday Runner Sneakers',
    description: 'Lightweight knit upper with responsive foam cushioning for all-day comfort.',
    price: 118.0,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    stock: 27,
  },
];

const seedProductsIfEmpty = async () => {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(INITIAL_PRODUCTS);
  }
};

module.exports = { INITIAL_PRODUCTS, seedProductsIfEmpty };
