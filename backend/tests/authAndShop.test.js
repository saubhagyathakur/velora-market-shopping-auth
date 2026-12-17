const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { seedProductsIfEmpty } = require('../utils/seedProducts');
const { clearRevokedTokens, getJwtSecret } = require('../utils/tokenUtils');

let mongoServer;

describe('User Authentication System & Shopping API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    clearRevokedTokens();
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);
    await seedProductsIfEmpty();
  });

  it('registers a user, hashes password with bcrypt, and returns JWT', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Alice Shopper',
        email: 'alice@example.com',
        password: 'password123',
      });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.ok(res.body.expiresAt);
    assert.equal(res.body.user.email, 'alice@example.com');
    assert.equal(res.body.user.role, 'user');

    const dbUser = await User.findOne({ email: 'alice@example.com' }).select('+password');
    assert.ok(dbUser);
    assert.notEqual(dbUser.password, 'password123');
    assert.ok(dbUser.password.startsWith('$2'));
  });

  it('logs in with valid credentials and protects dashboard route with JWT middleware', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob Buyer',
      email: 'bob@example.com',
      password: 'secret123',
    });

    // Unauthenticated access to dashboard is blocked
    const unauthRes = await request(app).get('/api/auth/dashboard');
    assert.equal(unauthRes.status, 401);

    // Login generates JWT
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'secret123' });

    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    // Authenticated access to dashboard returns user info
    const dashRes = await request(app)
      .get('/api/auth/dashboard')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.user.name, 'Bob Buyer');
    assert.equal(dashRes.body.user.email, 'bob@example.com');
    assert.ok(dashRes.body.tokenExpiresAt);
  });

  it('invalidates token on logout', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Carol',
      email: 'carol@example.com',
      password: 'password123',
    });

    const token = regRes.body.token;
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(logoutRes.status, 200);

    const dashRes = await request(app)
      .get('/api/auth/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashRes.status, 401);
    assert.equal(dashRes.body.code, 'TOKEN_REVOKED');
  });

  it('rejects expired JWT tokens with TOKEN_EXPIRED', async () => {
    const user = await User.create({
      name: 'Expired User',
      email: 'expired@example.com',
      password: 'password123',
    });

    const expiredToken = jwt.sign(
      { id: user._id.toString(), email: user.email, role: user.role },
      getJwtSecret(),
      { expiresIn: -10 }
    );

    const res = await request(app)
      .get('/api/auth/dashboard')
      .set('Authorization', `Bearer ${expiredToken}`);

    assert.equal(res.status, 401);
    assert.equal(res.body.code, 'TOKEN_EXPIRED');
  });

  it('enforces role-based authorization on admin routes and allows shopping orders for users', async () => {
    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'password123',
    });

    const adminRes = await request(app).post('/api/auth/register').send({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
    });

    // Regular user cannot create products
    const forbiddenRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${userRes.body.token}`)
      .send({
        name: 'Test Item',
        description: 'Desc',
        price: 10,
        category: 'Home',
      });
    assert.equal(forbiddenRes.status, 403);

    // Admin can create products
    const createdRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminRes.body.token}`)
      .send({
        name: 'Admin Special Lamp',
        description: 'Limited edition lamp',
        price: 45,
        category: 'Home',
      });
    assert.equal(createdRes.status, 201);

    // Regular user can place an order
    const productsRes = await request(app).get('/api/products');
    const firstProduct = productsRes.body.products[0];

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userRes.body.token}`)
      .send({
        items: [{ productId: firstProduct._id, quantity: 2 }],
      });

    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.order.items.length, 1);
    assert.equal(orderRes.body.order.totalAmount, Number((firstProduct.price * 2).toFixed(2)));
  });
});
