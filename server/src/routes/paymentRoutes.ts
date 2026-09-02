import { Router } from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  retryPayment,
  handleWebhook,
  getCustomerPayments,
  getPaymentById,
  getInvoiceByOrderId,
  getAdminPayments,
  refundPayment,
} from '../controllers/payment.controller.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// Webhook endpoint (public listener verified via signature)
router.post('/webhook', handleWebhook);

// Customer endpoints
router.post('/create', authenticate, createPaymentOrder);
router.post('/create-order', authenticate, createPaymentOrder);
router.post('/verify', authenticate, verifyPayment);
router.post('/retry', authenticate, retryPayment);
router.get('/', authenticate, getCustomerPayments);
router.get('/orders/:orderId/invoice', authenticate, getInvoiceByOrderId);
router.get('/admin', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), getAdminPayments);
router.get('/:id', authenticate, getPaymentById);

// Admin endpoints
router.post('/:id/refund', authenticate, authorize('ADMIN', 'MANAGER'), refundPayment);

export default router;
