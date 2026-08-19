import { Router } from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import { authenticate, authorize, optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate, getCategories);
router.get('/:id', getCategoryById);

router.post('/', authenticate, authorize('ADMIN', 'MANAGER'), createCategory);
router.patch('/:id', authenticate, authorize('ADMIN', 'MANAGER'), updateCategory);
router.delete('/:id', authenticate, authorize('ADMIN', 'MANAGER'), deleteCategory);

export default router;
