import { Router } from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { getKitchenOrders, updateKitchenOrderStatus } from '../controllers/kitchenController.js';

const router = Router();

router.use(authenticate);
router.use(authorize('STAFF', 'MANAGER', 'ADMIN'));

router.get('/orders', getKitchenOrders);
router.patch('/orders/:id/status', updateKitchenOrderStatus);

export default router;
