import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await User.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await mongoose.disconnect();
});

describe('CaféFlow Auth & RBAC Integration API Tests', () => {
  const testCustomer = {
    name: 'Alice Customer',
    email: 'alice@example.com',
    password: 'Password123!',
    role: 'CUSTOMER',
  };

  const testAdmin = {
    name: 'Bob Admin',
    email: 'bobadmin@example.com',
    password: 'AdminPassword123!',
    role: 'ADMIN',
  };

  let customerToken = '';
  let adminToken = '';

  it('1. Register a new CUSTOMER user successfully', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testCustomer);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(testCustomer.email.toLowerCase());
    expect(res.body.data.user.role).toBe('CUSTOMER');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.token).toBeDefined();

    customerToken = res.body.data.token;
  });

  it('2. Prevent duplicate email registration', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(testCustomer);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('3. Fail login with incorrect password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testCustomer.email, password: 'WrongPassword999!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('4. Successfully login CUSTOMER user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: testCustomer.email, password: testCustomer.password });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  it('5. Access protected /me route with valid token', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(testCustomer.email.toLowerCase());
  });

  it('6. Block CUSTOMER role from accessing ADMIN dashboard (RBAC 403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('7. Register ADMIN user and grant access to /admin/dashboard (RBAC 200 OK)', async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send(testAdmin);

    expect(regRes.status).toBe(201);
    adminToken = regRes.body.data.token;

    const adminRes = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.success).toBe(true);
    expect(adminRes.body.data.systemOverview).toBeDefined();
  });
});
