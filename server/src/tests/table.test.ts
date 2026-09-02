import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';
import { Table } from '../models/Table';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await Table.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await Table.deleteMany({});
  await User.deleteMany({});
  await mongoose.disconnect();
});

describe('Phase 5 Table Management & QR Integration API Tests', () => {
  let adminToken = '';
  let customerToken = '';
  let createdTableId = '';
  let createdPublicToken = '';

  const adminUser = {
    name: 'Admin Manager',
    email: 'admin_table@example.com',
    password: 'Password123!',
    role: 'ADMIN',
  };

  const customerUser = {
    name: 'Customer Table',
    email: 'cust_table@example.com',
    password: 'Password123!',
    role: 'CUSTOMER',
  };

  it('1. Register test admin and customer users', async () => {
    const adminRes = await request(app).post('/api/v1/auth/register').send(adminUser);
    expect(adminRes.status).toBe(201);
    adminToken = adminRes.body.data.token;

    const custRes = await request(app).post('/api/v1/auth/register').send(customerUser);
    expect(custRes.status).toBe(201);
    customerToken = custRes.body.data.token;
  });

  it('2. Create new table (ADMIN role authorized)', async () => {
    const res = await request(app)
      .post('/api/v1/tables')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        tableNumber: '12',
        capacity: 4,
        location: 'INDOOR',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.table.tableNumber).toBe('12');
    expect(res.body.data.table.status).toBe('AVAILABLE');
    expect(res.body.data.table.publicToken).toMatch(/^cf_tbl_/);
    expect(res.body.data.table.qrCode).toBeDefined();

    createdTableId = res.body.data.table._id;
    createdPublicToken = res.body.data.table.publicToken;
  });

  it('3. Block CUSTOMER role from creating tables (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/v1/tables')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        tableNumber: '99',
        capacity: 2,
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('4. Resolve public QR code token for table context', async () => {
    const res = await request(app).get(`/api/v1/qr/tables/${createdPublicToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.table.tableNumber).toBe('12');
    expect(res.body.data.tableSession.sessionId).toBeDefined();
  });

  it('5. Update table status via TableStatusService authority', async () => {
    const res = await request(app)
      .patch(`/api/v1/tables/${createdTableId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'OCCUPIED' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.table.status).toBe('OCCUPIED');
  });

  it('6. Regenerate QR code token for table', async () => {
    const res = await request(app)
      .post(`/api/v1/tables/${createdTableId}/qr`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.table.publicToken).not.toBe(createdPublicToken);
  });
});
