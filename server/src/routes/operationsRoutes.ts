import { Router } from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { getOperationsSummary } from '../controllers/operationsController.js';

const router = Router();

router.use(authenticate);
router.use(authorize('MANAGER', 'ADMIN'));

router.get('/summary', getOperationsSummary);

export default router;
