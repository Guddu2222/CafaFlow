import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';
import { Table } from '../models/Table';
import { Reservation } from '../models/Reservation';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await Reservation.deleteMany({});
  await Table.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await Reservation.deleteMany({});
  await Table.deleteMany({});
  await User.deleteMany({});
  await mongoose.disconnect();
});

describe('Phase 5 Reservation Availability Engine & Concurrency Tests', () => {
  let customerToken = '';
  let adminToken = '';
  let table4Id = '';
  let reservationId = '';

  const testCustomer = {
    name: 'Charlie Customer',
    email: 'charlie@example.com',
    password: 'Password123!',
    role: 'CUSTOMER',
  };

  const testAdmin = {
    name: 'Admin Manager',
    email: 'admin_res@example.com',
    password: 'Password123!',
    role: 'ADMIN',
  };

  it('1. Setup test users and test tables', async () => {
    const custRes = await request(app).post('/api/v1/auth/register').send(testCustomer);
    customerToken = custRes.body.data.token;

    const adminRes = await request(app).post('/api/v1/auth/register').send(testAdmin);
    adminToken = adminRes.body.data.token;

    const tableRes = await request(app)
      .post('/api/v1/tables')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tableNumber: '4', capacity: 4, location: 'INDOOR' });

    table4Id = tableRes.body.data.table._id;
  });

  it('2. Search table availability for 2026-08-22 at 19:00 (4 guests)', async () => {
    const res = await request(app)
      .get('/api/v1/reservations/availability')
      .query({
        date: '2026-08-22',
        startTime: '2026-08-22T19:00:00.000Z',
        partySize: 4,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.availableTables.length).toBeGreaterThan(0);
    expect(res.body.data.availableTables[0]._id).toBe(table4Id);
  });

  it('3. Book reservation for Table 4 on 2026-08-22 at 19:00', async () => {
    const res = await request(app)
      .post('/api/v1/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        tableId: table4Id,
        date: '2026-08-22',
        startTime: '2026-08-22T19:00:00.000Z',
        partySize: 4,
        notes: 'Window seat please',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reservation.reservationNumber).toMatch(/^RES-CF-/);
    expect(res.body.data.reservation.status).toBe('CONFIRMED');

    reservationId = res.body.data.reservation._id;

    // Verify Table status updated to RESERVED
    const tableCheck = await Table.findById(table4Id);
    expect(tableCheck?.status).toBe('RESERVED');
  });

  it('4. Prevent double booking for overlapping time slot (19:30)', async () => {
    const res = await request(app)
      .post('/api/v1/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        tableId: table4Id,
        date: '2026-08-22',
        startTime: '2026-08-22T19:30:00.000Z', // Overlaps with 19:00 - 20:30 duration
        partySize: 2,
      });

    expect(res.status).toBe(409); // 409 Conflict
    expect(res.body.success).toBe(false);
  });

  it('5. Admin updates reservation status from CONFIRMED -> SEATED (Table becomes OCCUPIED)', async () => {
    const res = await request(app)
      .patch(`/api/v1/reservations/admin/${reservationId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SEATED' });

    expect(res.status).toBe(200);
    expect(res.body.data.reservation.status).toBe('SEATED');

    const tableCheck = await Table.findById(table4Id);
    expect(tableCheck?.status).toBe('OCCUPIED');
  });

  it('6. Admin updates reservation status from SEATED -> COMPLETED (Table becomes CLEANING)', async () => {
    const res = await request(app)
      .patch(`/api/v1/reservations/admin/${reservationId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'COMPLETED' });

    expect(res.status).toBe(200);
    expect(res.body.data.reservation.status).toBe('COMPLETED');

    const tableCheck = await Table.findById(table4Id);
    expect(tableCheck?.status).toBe('CLEANING');
  });

  it('7. Enforce invalid state transition guard (COMPLETED -> SEATED should fail 400 Bad Request)', async () => {
    const res = await request(app)
      .patch(`/api/v1/reservations/admin/${reservationId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'SEATED' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
