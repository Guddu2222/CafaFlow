import { Router } from 'express';
import { resolveQrToken } from '../controllers/qrController.js';

const router = Router();

// Public QR Code token verification route
router.get('/tables/:token', resolveQrToken);

export default router;
