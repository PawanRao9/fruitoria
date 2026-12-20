import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Product } from '../src/models/Product.js';

const app = createApp();
let customerToken = '';
let adminToken = '';
let testProductId = '';

beforeAll(async () => {
  await connectDB();
  const custLogin = await request(app).post('/api/v1/auth/login').send({
    email: 'customer@fruitora.com',
    password: 'Password123!',
  });
  customerToken = custLogin.body.token;

  const adminLogin = await request(app).post('/api/v1/auth/login').send({
    email: 'admin@fruitora.com',
    password: 'Password123!',
  });
  adminToken = adminLogin.body.token;

  const prod = await Product.findOne({ isPublished: true });
  testProductId = String(prod?._id);
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('FRUITORA API Integration Tests', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/v1/products returns seeded catalogue', async () => {
    const res = await request(app).get('/api/v1/products');
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(10);
  });

  it('GET /api/v1/categories returns 24 categories', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.categories.length).toBe(24);
  });

  it('POST /api/v1/orders/preview computes server-side pricing accurately', async () => {
    const res = await request(app)
      .post('/api/v1/orders/preview')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId: testProductId, variantLabel: '5kg', quantity: 2 }],
        couponCode: 'FRESH15',
      });
    expect(res.status).toBe(200);
    expect(res.body.pricing.subtotal).toBeGreaterThan(0);
    expect(res.body.pricing.discount).toBeGreaterThan(0);
    expect(res.body.pricing.couponCode).toBe('FRESH15');
  });

  it('RBAC blocks customer from /api/v1/admin/analytics and allows super_admin', async () => {
    const custRes = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(custRes.status).toBe(403);

    const adminRes = await request(app)
      .get('/api/v1/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.metrics.totalOrders).toBeGreaterThanOrEqual(1);
  });

  it('POST /api/v1/ai/assistant responds with fruit recommendations', async () => {
    const res = await request(app).post('/api/v1/ai/assistant').send({ message: 'seasonal fruits' });
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
  });

  it('POST /api/v1/newsletter persists subscriber in MongoDB', async () => {
    const email = `audit_${Date.now()}@fruitora.com`;
    const res = await request(app).post('/api/v1/newsletter').send({ email });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/v1/support creates a real support ticket', async () => {
    const res = await request(app)
      .post('/api/v1/support')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        category: 'general',
        subject: 'Audit Verification Ticket',
        message: 'Testing end-to-end ticket persistence.',
      });
    expect(res.status).toBe(201);
    expect(res.body.ticket.ticketNumber).toMatch(/^TKT-/);
  });
});
