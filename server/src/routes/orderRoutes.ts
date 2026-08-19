import { Router } from 'express';
import {
  validateCart,
  createOrder,
  getCustomerOrders,
  getOrderById,
  cancelOrder,
  getAdminOrders,
  updateOrderStatus,
} from '../controllers/order.controller.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// Customer endpoints
router.post('/validate-cart', validateCart);
router.post('/', authenticate, createOrder);
router.get('/', authenticate, getCustomerOrders);
router.get('/admin', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), getAdminOrders);
router.get('/:id', authenticate, getOrderById);
router.patch('/:id/cancel', authenticate, cancelOrder);

// Admin endpoints
router.patch('/:id/status', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), updateOrderStatus);

export default router;
