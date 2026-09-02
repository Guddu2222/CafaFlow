import { Router } from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import {
  getTables,
  getTableById,
  createTable,
  updateTable,
  updateTableStatus,
  generateTableQr,
} from '../controllers/tableController.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('STAFF', 'MANAGER', 'ADMIN'), getTables);
router.get('/:id', authorize('STAFF', 'MANAGER', 'ADMIN'), getTableById);
router.post('/', authorize('MANAGER', 'ADMIN'), createTable);
router.patch('/:id', authorize('MANAGER', 'ADMIN'), updateTable);
router.patch('/:id/status', authorize('STAFF', 'MANAGER', 'ADMIN'), updateTableStatus);
router.post('/:id/qr', authorize('MANAGER', 'ADMIN'), generateTableQr);

export default router;
