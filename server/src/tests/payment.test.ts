import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { MenuItem } from '../models/MenuItem';
import { Order } from '../models/Order';
import { Payment } from '../models/Payment';
import { Refund } from '../models/Refund';
import { Invoice } from '../models/Invoice';
import { PaymentEvent } from '../models/PaymentEvent';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await User.deleteMany({});
  await Category.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
  await Payment.deleteMany({});
  await Refund.deleteMany({});
  await Invoice.deleteMany({});
  await PaymentEvent.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await Category.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
  await Payment.deleteMany({});
  await Refund.deleteMany({});
  await Invoice.deleteMany({});
  await PaymentEvent.deleteMany({});
  await mongoose.disconnect();
});

describe('CaféFlow Phase 4 Payment & Invoice Integration API Tests', () => {
  let adminToken = '';
  let customerAToken = '';
  let customerBToken = '';
  let categoryId = '';
  let menuItemId = '';
  let createdOrderId = '';
  let createdOrderNumber = '';
  let createdPaymentOrderId = '';
  let createdPaymentId = '';

  beforeAll(async () => {
    // Set Mock Payment mode for testing
    process.env.PAYMENT_MODE = 'mock';

    // 1. Setup Users
    const adminRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Pay Admin',
      email: 'payadmin@example.com',
      password: 'AdminPassword123!',
      role: 'ADMIN',
    });
    adminToken = adminRes.body.data.token;

    const custARes = await request(app).post('/api/v1/auth/register').send({
      name: 'Customer PayAlice',
      email: 'alice.pay@example.com',
      password: 'CustomerPassword123!',
      role: 'CUSTOMER',
    });
    customerAToken = custARes.body.data.token;

    const custBRes = await request(app).post('/api/v1/auth/register').send({
      name: 'Customer PayBob',
      email: 'bob.pay@example.com',
      password: 'CustomerPassword123!',
      role: 'CUSTOMER',
    });
    customerBToken = custBRes.body.data.token;

    // 2. Setup Category & Menu Item
    const catRes = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Payment Drinks', displayOrder: 1 });
    categoryId = catRes.body.data._id;

    const itemRes = await request(app)
      .post('/api/v1/menu')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Cold Brew Coffee',
        description: 'Smooth slow-steeped cold brew',
        categoryId,
        price: 150,
        isAvailable: true,
      });
    menuItemId = itemRes.body.data._id;

    // 3. Setup Order for Alice
    const orderRes = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${customerAToken}`)
      .send({
        orderType: 'TAKEAWAY',
        items: [{ menuItemId, quantity: 2 }], // 2 * 150 = 300 subtotal. Tax 15 => Total 315.
      });

    createdOrderId = orderRes.body.data._id;
    createdOrderNumber = orderRes.body.data.orderNumber;
  });

  describe('1. Payment Order Creation API', () => {
    it('should allow customer to create payment order with server-authoritative amount (201 Created)', async () => {
      const res = await request(app)
        .post('/api/v1/payments/create')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ orderId: createdOrderId });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.amount).toBe(315); // 300 + 5% tax
      expect(res.body.data.currency).toBe('INR');
      expect(res.body.data.providerOrderId).toBeDefined();

      createdPaymentOrderId = res.body.data.providerOrderId;
      createdPaymentId = res.body.data.paymentId;
    });

    it('should block Customer Bob from creating payment for Customer Alice order (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/v1/payments/create')
        .set('Authorization', `Bearer ${customerBToken}`)
        .send({ orderId: createdOrderId });

      expect(res.status).toBe(403);
    });
  });

  describe('2. Payment Verification & Invoice Generation API', () => {
    it('should verify payment, mark Order CONFIRMED & generate Invoice (200 OK)', async () => {
      const res = await request(app)
        .post('/api/v1/payments/verify')
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({
          orderId: createdOrderId,
          providerOrderId: createdPaymentOrderId,
          providerPaymentId: `pay_mock_${Date.now()}`,
          signature: 'valid_mock_signature',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('PAID');

      // Check Order is now CONFIRMED and paymentStatus = PAID
      const orderCheck = await request(app)
        .get(`/api/v1/orders/${createdOrderId}`)
        .set('Authorization', `Bearer ${customerAToken}`);

      expect(orderCheck.body.data.status).toBe('CONFIRMED');
      expect(orderCheck.body.data.paymentStatus).toBe('PAID');
    });

    it('should allow Customer Alice to download/view generated Invoice (200 OK)', async () => {
      const res = await request(app)
        .get(`/api/v1/payments/orders/${createdOrderId}/invoice`)
        .set('Authorization', `Bearer ${customerAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.invoice.invoiceNumber).toMatch(/^INV-CF-\d{8}-\d{4}$/);
      expect(res.body.data.invoice.total).toBe(315);
    });
  });

  describe('3. Admin Refund API', () => {
    it('should allow Admin to initiate a refund for paid order (200 OK)', async () => {
      const res = await request(app)
        .post(`/api/v1/payments/${createdPaymentId}/refund`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ reason: 'Customer requested cancellation' });

      expect(res.status).toBe(200);
      expect(res.body.data.payment.status).toBe('REFUNDED');
      expect(res.body.data.refund.status).toBe('COMPLETED');
    });

    it('should block non-admin from issuing refund (403 Forbidden)', async () => {
      const res = await request(app)
        .post(`/api/v1/payments/${createdPaymentId}/refund`)
        .set('Authorization', `Bearer ${customerAToken}`)
        .send({ reason: 'Customer refund' });

      expect(res.status).toBe(403);
    });
  });
});
