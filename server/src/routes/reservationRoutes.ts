import { Router } from 'express';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/authMiddleware.js';
import {
  getAvailability,
  createReservation,
  getCustomerReservations,
  getReservationById,
  cancelReservation,
  getAdminReservations,
  updateAdminReservationStatus,
} from '../controllers/reservationController.js';

const router = Router();

// Public / Customer availability check
router.get('/availability', optionalAuthenticate, getAvailability);

// Customer protected reservation routes
router.post('/', authenticate, authorize('CUSTOMER', 'STAFF', 'MANAGER', 'ADMIN'), createReservation);
router.get('/', authenticate, authorize('CUSTOMER', 'STAFF', 'MANAGER', 'ADMIN'), getCustomerReservations);

// Admin reservation query (placed before :id route to avoid collision)
router.get('/admin', authenticate, authorize('STAFF', 'MANAGER', 'ADMIN'), getAdminReservations);
router.patch('/admin/:id/status', authenticate, authorize('STAFF', 'MANAGER', 'ADMIN'), updateAdminReservationStatus);

// Specific reservation details and cancellation
router.get('/:id', authenticate, getReservationById);
router.patch('/:id/cancel', authenticate, cancelReservation);

export default router;
