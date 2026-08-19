import { z } from 'zod';

const customizationOptionSchema = z.object({
  name: z.string().min(1, 'Option name is required').max(50),
  priceModifier: z.number().min(0, 'Price modifier must be >= 0'),
});

const customizationGroupSchema = z.object({
  name: z.string().min(1, 'Group name is required').max(50),
  required: z.boolean().optional().default(false),
  options: z.array(customizationOptionSchema).min(1, 'At least one option is required'),
});

export const createMenuItemSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name cannot exceed 100 characters'),
  slug: z.string().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens').optional(),
  description: z.string().min(5, 'Description must be at least 5 characters').max(500, 'Description cannot exceed 500 characters'),
  categoryId: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Price must be a positive number'),
  image: z.string().url('Invalid image URL').or(z.literal('')).optional(),
  images: z.array(z.string()).optional().default([]),
  isVeg: z.boolean().optional().default(true),
  isAvailable: z.boolean().optional().default(true),
  preparationTime: z.number().int().min(1, 'Preparation time must be at least 1 minute').optional().default(15),
  tags: z.array(z.string()).optional().default([]),
  ingredients: z.array(z.string()).optional().default([]),
  allergens: z.array(z.string()).optional().default([]),
  calories: z.number().int().min(0).optional(),
  customizationGroups: z.array(customizationGroupSchema).optional().default([]),
  displayOrder: z.number().int().min(0).optional().default(0),
});

export const updateMenuItemSchema = createMenuItemSchema.partial();

export const menuQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().optional(),
  category: z.string().optional(),
  isVeg: z.coerce.boolean().optional(),
  isAvailable: z.coerce.boolean().optional(),
  tags: z.string().optional(),
  sort: z.enum(['popular', 'price_asc', 'price_desc', 'name_asc', 'newest']).optional().default('newest'),
});
