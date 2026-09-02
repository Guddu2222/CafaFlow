import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';
import { MenuItem } from '../models/MenuItem';
import { Category } from '../models/Category';
import { Order } from '../models/Order';
import { Table } from '../models/Table';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await Order.deleteMany({});
  await MenuItem.deleteMany({});
  await Category.deleteMany({});
  await Table.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await Order.deleteMany({});
  await MenuItem.deleteMany({});
  await Category.deleteMany({});
  await Table.deleteMany({});
  await User.deleteMany({});
  await mongoose.disconnect();
});

describe('Phase 5 Kitchen Display System (KDS) Integration API Tests', () => {
  let staffToken = '';
  let customerToken = '';
  let createdOrderId = '';

  it('1. Setup staff & customer user and seed order', async () => {
    const staffRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Staff Kitchen',
      email: 'staff_kitchen@example.com',
      password: 'Password123!',
      role: 'STAFF',
    });
    staffToken = staffRes.body.data.token;

    const custRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Customer Kitchen',
      email: 'cust_kitchen@example.com',
      password: 'Password123!',
      role: 'CUSTOMER',
    });
    customerToken = custRes.body.data.token;

    const category = await Category.create({ name: 'Coffee', slug: 'coffee', displayOrder: 1 });
    const menuItem = await MenuItem.create({
      name: 'Cappuccino',
      slug: 'cappuccino',
      description: 'Rich espresso with silky milk foam',
      price: 180,
      categoryId: category._id,
      category: category._id,
      isAvailable: true,
    });
    const table = await Table.create({ tableNumber: '1', capacity: 2, publicToken: 'cf_tbl_test1' });

    const orderRes = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderType: 'DINE_IN',
        publicTableToken: table.publicToken,
        items: [{ menuItemId: menuItem._id.toString(), quantity: 2 }],
      });

    expect(orderRes.status).toBe(201);
    createdOrderId = orderRes.body.data._id;
  });

  it('2. Fetch kitchen orders queue (STAFF role authorized)', async () => {
    const res = await request(app)
      .get('/api/v1/kitchen/orders')
      .set('Authorization', `Bearer ${staffToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.orders.length).toBeGreaterThan(0);
  });

  it('3. Block CUSTOMER role from kitchen endpoints (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/v1/kitchen/orders')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('4. Update kitchen order status to PREPARING', async () => {
    const res = await request(app)
      .patch(`/api/v1/kitchen/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'PREPARING' });

    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe('PREPARING');
  });

  it('5. Update kitchen order status to READY', async () => {
    const res = await request(app)
      .patch(`/api/v1/kitchen/orders/${createdOrderId}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'READY' });

    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe('READY');
  });
});
