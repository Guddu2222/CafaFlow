import { Router } from 'express';
import {
  getMenuItems,
  getMenuItemByIdOrSlug,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getCatalogStats,
} from '../controllers/menu.controller.js';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate, getMenuItems);
router.get('/stats', authenticate, authorize('ADMIN', 'MANAGER', 'STAFF'), getCatalogStats);
router.get('/:id', getMenuItemByIdOrSlug);

router.post('/', authenticate, authorize('ADMIN', 'MANAGER'), createMenuItem);
router.patch('/:id', authenticate, authorize('ADMIN', 'MANAGER'), updateMenuItem);
router.delete('/:id', authenticate, authorize('ADMIN', 'MANAGER'), deleteMenuItem);

export default router;
