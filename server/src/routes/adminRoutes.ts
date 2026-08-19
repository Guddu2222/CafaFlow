import { Router } from 'express';
import { getAdminDashboard } from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard', authenticate, authorize('ADMIN', 'MANAGER'), getAdminDashboard);

export default router;
