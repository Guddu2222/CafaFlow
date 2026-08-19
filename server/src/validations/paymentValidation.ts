import { z } from 'zod';

export const createPaymentOrderSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
  providerOrderId: z.string().min(1, 'Provider Order ID is required'),
  providerPaymentId: z.string().min(1, 'Provider Payment ID is required'),
  signature: z.string().min(1, 'Payment signature is required'),
});

export const retryPaymentSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required'),
});

export const refundPaymentSchema = z.object({
  paymentId: z.string().min(1, 'Payment ID is required'),
  amount: z.number().positive('Refund amount must be greater than 0').optional(),
  reason: z.string().max(300, 'Reason cannot exceed 300 characters').optional().default(''),
});

export const paymentQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
  search: z.string().optional(),
  status: z.enum(['PENDING', 'PROCESSING', 'PAID', 'FAILED', 'CANCELLED', 'REFUND_PENDING', 'REFUNDED']).optional(),
});
