import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { NotFoundError } from './utils/errors.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import menuRoutes from './routes/menuRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import tableRoutes from './routes/tableRoutes.js';
import qrRoutes from './routes/qrRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import kitchenRoutes from './routes/kitchenRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import operationsRoutes from './routes/operationsRoutes.js';

const app = express();

// Security & Rate Limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

// Middleware
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'CaféFlow API is healthy and operational',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/menu', menuRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/tables', tableRoutes);
app.use('/api/v1/qr', qrRoutes);
app.use('/api/v1/reservations', reservationRoutes);
app.use('/api/v1/kitchen', kitchenRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/admin/operations', operationsRoutes);

// 404 Route Handler
app.use((_req, _res, next) => {
  next(new NotFoundError('The requested API endpoint does not exist'));
});

// Global Centralized Error Handler
app.use(errorHandler);

export default app;
