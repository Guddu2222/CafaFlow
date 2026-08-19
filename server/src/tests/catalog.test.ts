import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { MenuItem } from '../models/MenuItem';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/cafeflow_test';

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGODB_URI);
  }
  await User.deleteMany({});
  await Category.deleteMany({});
  await MenuItem.deleteMany({});
});

afterAll(async () => {
  await User.deleteMany({});
  await Category.deleteMany({});
  await MenuItem.deleteMany({});
  await mongoose.disconnect();
});

describe('CaféFlow Phase 2 Catalog & Menu Integration API Tests', () => {
  let adminToken = '';
  let customerToken = '';
  let testCategoryId = '';
  let testMenuItemId = '';

  beforeAll(async () => {
    // Create admin user
    const adminRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Catalog Admin',
        email: 'catadmin@example.com',
        password: 'AdminPassword123!',
        role: 'ADMIN',
      });
    adminToken = adminRes.body.data.token;

    // Create customer user
    const custRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Catalog Customer',
        email: 'catcustomer@example.com',
        password: 'CustomerPassword123!',
        role: 'CUSTOMER',
      });
    customerToken = custRes.body.data.token;
  });

  describe('Category API', () => {
    it('1. Admin can create a new category (201 Created)', async () => {
      const res = await request(app)
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Specialty Beverages',
          description: 'Handcrafted signature coffee and teas',
          displayOrder: 1,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Specialty Beverages');
      expect(res.body.data.slug).toBe('specialty-beverages');
      testCategoryId = res.body.data._id;
    });

    it('2. Prevent non-admin from creating category (403 Forbidden)', async () => {
      const res = await request(app)
        .post('/api/v1/categories')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: 'Unauthorized Category',
        });

      expect(res.status).toBe(403);
    });

    it('3. Public can get categories list (200 OK)', async () => {
      const res = await request(app).get('/api/v1/categories');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('4. Admin can update category (200 OK)', async () => {
      const res = await request(app)
        .patch(`/api/v1/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          description: 'Updated description for specialty drinks',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.description).toBe('Updated description for specialty drinks');
    });
  });

  describe('MenuItem API', () => {
    it('1. Admin can create a new menu item (201 Created)', async () => {
      const res = await request(app)
        .post('/api/v1/menu')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Iced Cinnamon Latte',
          description: 'Espresso with cinnamon syrup and cold oat milk',
          categoryId: testCategoryId,
          price: 199,
          isVeg: true,
          isAvailable: true,
          preparationTime: 6,
          tags: ['Iced', 'Cinnamon', 'Popular'],
          ingredients: ['Espresso', 'Cinnamon syrup', 'Oat milk'],
          allergens: [],
          customizationGroups: [
            {
              name: 'Size',
              required: true,
              options: [
                { name: 'Regular', priceModifier: 0 },
                { name: 'Large', priceModifier: 40 },
              ],
            },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Iced Cinnamon Latte');
      expect(res.body.data.slug).toBe('iced-cinnamon-latte');
      expect(res.body.data.price).toBe(199);
      testMenuItemId = res.body.data._id;
    });

    it('2. Block category deletion when menu items exist (400 Bad Request)', async () => {
      const res = await request(app)
        .delete(`/api/v1/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('contains 1 menu item');
    });

    it('3. Public query menu with search & filters (200 OK)', async () => {
      const res = await request(app)
        .get('/api/v1/menu?search=cinnamon&isVeg=true&page=1&limit=10');

      expect(res.status).toBe(200);
      expect(res.body.data.items).toBeDefined();
      expect(res.body.data.pagination.totalItems).toBe(1);
      expect(res.body.data.items[0].name).toBe('Iced Cinnamon Latte');
    });

    it('4. Public can view menu item details by slug (200 OK)', async () => {
      const res = await request(app).get('/api/v1/menu/iced-cinnamon-latte');

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Iced Cinnamon Latte');
      expect(res.body.data.customizationGroups.length).toBe(1);
    });

    it('5. Admin can update menu item availability (200 OK)', async () => {
      const res = await request(app)
        .patch(`/api/v1/menu/${testMenuItemId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isAvailable: false });

      expect(res.status).toBe(200);
      expect(res.body.data.isAvailable).toBe(false);
    });

    it('6. Admin can delete menu item (200 OK)', async () => {
      const res = await request(app)
        .delete(`/api/v1/menu/${testMenuItemId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it('7. Admin can delete category now that it has no menu items (200 OK)', async () => {
      const res = await request(app)
        .delete(`/api/v1/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });
  });
});
