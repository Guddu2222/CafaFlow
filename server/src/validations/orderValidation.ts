import { z } from 'zod';

export const selectedCustomizationInputSchema = z.object({
  groupName: z.string().min(1, 'Group name is required'),
  optionName: z.string().min(1, 'Option name is required'),
});

export const cartItemInputSchema = z.object({
  menuItemId: z.string().min(1, 'Menu item ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(20, 'Quantity per item cannot exceed 20'),
  selectedCustomizations: z.array(selectedCustomizationInputSchema).optional().default([]),
});

export const validateCartSchema = z.object({
  items: z.array(cartItemInputSchema).min(1, 'Cart cannot be empty'),
});

export const deliveryAddressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required for delivery').max(100),
  phone: z.string().min(8, 'Valid phone number is required for delivery').max(20),
  address: z.string().min(5, 'Street address is required').max(300),
  city: z.string().min(2, 'City is required').max(100),
  state: z.string().min(2, 'State is required').max(100),
  postalCode: z.string().min(3, 'Postal code is required').max(20),
  deliveryInstructions: z.string().max(300).optional().default(''),
});

export const createOrderSchema = z.object({
  items: z.array(cartItemInputSchema).min(1, 'Order must contain at least one item'),
  orderType: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']),
  publicTableToken: z.string().optional(),
  tableId: z.string().optional(),
  deliveryAddress: deliveryAddressSchema.optional(),
  notes: z.string().max(500, 'Order notes cannot exceed 500 characters').optional().default(''),
  idempotencyKey: z.string().optional(),
}).refine(
  (data) => {
    if (data.orderType === 'DELIVERY' && !data.deliveryAddress) {
      return false;
    }
    return true;
  },
  {
    message: 'Delivery address is required when Order Type is DELIVERY',
    path: ['deliveryAddress'],
  }
);

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']),
});

export const cancelOrderSchema = z.object({
  reason: z.string().max(300, 'Reason cannot exceed 300 characters').optional().default(''),
});

export const orderQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
  search: z.string().optional(),
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']).optional(),
  orderType: z.enum(['DINE_IN', 'TAKEAWAY', 'DELIVERY']).optional(),
});
