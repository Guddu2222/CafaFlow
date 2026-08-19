import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { MenuItem } from '../models/MenuItem';
import { Order } from '../models/Order';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await User.deleteMany({});
  await Category.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await Category.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
  await mongoose.disconnect();
});

describe('CaféFlow Phase 3 Cart, Checkout & Order API Tests', () => {
  let adminToken = '';
  let customerAToken = '';
  let customerBToken = '';
  let categoryId = '';
  let menuItemAvailableId = '';
  let menuItemUnavailableId = '';
  let createdOrderId = '';
  let createdOrderNumber = '';

  beforeAll(async () => {
    // 1. Setup users
    const adminRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Order Admin',
      email: 'orderadmin@example.com',
      password: 'AdminPassword123!',
      role: 'ADMIN',
    });
    adminToken = adminRes.body.data.token;

    const custARes = await request(app).post('/api/v1/auth/register').send({
      name: 'Customer Alice',
      email: 'alice.order@example.com',
      password: 'CustomerPassword123!',
      role: 'CUSTOMER',
    });
    customerAToken = custARes.body.data.token;

    const custBRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Customer Bob',
      email: 'bob.order@example.com',
      password: 'CustomerPassword123!',
      role: 'CUSTOMER',
    });
    customerBToken = custBRes.body.data.token;

    // 2. Setup Category & Menu Items
    const catRes = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Coffee Classics', displayOrder: 1 });
    categoryId = catRes.body.data._id;

    const item1Res = await request(app)
      .post('/api/v1/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Caramel Macchiato',
        description: 'Espresso with vanilla syrup, milk, and caramel drizzle',
        categoryId,
        price: 200,
        isAvailable: true,
        customizationGroups: [
          {
            name: 'Size',
            required: true,
            options: [
              { name: 'Regular', priceModifier: 0 },
              { name: 'Large', priceModifier: 50 },
            ],
          },
        ],
      });
    menuItemAvailableId = item1Res.body.data._id;

    const item2Res = await request(app)
      .post('/api/v1/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Seasonal Pumpkin Spice Latte',
        description: 'Spiced pumpkin syrup with espresso and whipped cream',
        categoryId,
        price: 250,
        isAvailable: false, // Currently unavailable
      });
    menuItemUnavailableId = item2Res.body.data._id;
  });

  describe('1. Cart Validation API', () => {
    it('should validate cart and recalculate authoritative prices (200 OK)', async () => {
      const res = await request(app)
        .post('/api/v1/orders/validate-cart')
        .send({
          orderType: 'DELIVERY',
          items: [
            {
              menuItemId: menuItemAvailableId,
              quantity: 2,
              selectedCustomizations: [{ groupName: 'Size', optionName: 'Large' }],
            },
          ],
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      // Unit price = 200 + 50 = 250. Quantity 2 => Subtotal = 500.
      expect(res.body.data.pricing.subtotal).toBe(500);
      // Tax 5% of 500 = 25. Delivery fee = 40. Total = 565.
      expect(res.body.data.pricing.tax).toBe(25);
      expect(res.body.data.pricing.deliveryFee).toBe(40);
      expect(res.body.data.pricing.total).toBe(565);
    });

    it('should reject cart validation if an item is unavailable (400 Bad Request)', async () => {
      const res = await request(app)
        .post('/api/v1/orders/validate-cart')
        .send({
          orderType: 'TAKEAWAY',
          items: [{ menuItemId: menuItemUnavailableId, quantity: 1 }],
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('currently unavailable');
    });
  });

  describe('2. Order Creation & Security Ownership API', () => {
    it('should allow customer to create an order (201 Created)', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({
          orderType: 'DELIVERY',
          deliveryAddress: {
            fullName: 'Customer Alice',
            phone: '+1 555-019-4402',
            address: '123 Baker Street',
            city: 'London',
            state: 'UK',
            postalCode: 'NW1 6XE',
          },
          notes: 'Please ring doorbell upon arrival',
          items: [
            {
              menuItemId: menuItemAvailableId,
              quantity: 1,
              selectedCustomizations: [{ groupName: 'Size', optionName: 'Regular' }],
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toMatch(/^CF-\d{8}-\d{4}$/);
      expect(res.body.data.status).toBe('PENDING');
      expect(res.body.data.pricing.subtotal).toBe(200);

      createdOrderId = res.body.data._id;
      createdOrderNumber = res.body.data.orderNumber;
    });

    it('should allow owner Customer Alice to view order details (200 OK)', async () => {
      const res = await request(app)
        .get(`/api/v1/orders/${createdOrderId}`)
        .set('Authorization', `Bearer ${customerAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.orderNumber).toBe(createdOrderNumber);
    });

    it('should block Customer Bob from viewing Customer Alice order (403 Forbidden)', async () => {
      const res = await request(app)
        .get(`/api/v1/orders/${createdOrderId}`)
        .set('Authorization', `Bearer ${customerBToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('3. Order Status Transitions & Cancellation API', () => {
    it('should allow Admin to transition order status from PENDING to CONFIRMED (200 OK)', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'CONFIRMED' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('CONFIRMED');
    });

    it('should block invalid status transition jump (e.g. CONFIRMED -> COMPLETED) (400 Bad Request)', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'COMPLETED' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid order status transition');
    });

    it('should block customer cancellation after processing has started (400 Bad Request)', async () => {
      const res = await request(app)
        .patch(`/api/v1/orders/${createdOrderId}/cancel`)
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ reason: 'Changed my mind' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('can no longer be cancelled');
    });
  });
});
