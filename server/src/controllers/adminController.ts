import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import { User } from '../models/User.js';

export const getAdminDashboard = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'CUSTOMER' });
    const totalStaff = await User.countDocuments({ role: { $in: ['STAFF', 'MANAGER', 'ADMIN'] } });

    return res.status(200).json({
      success: true,
      message: 'Admin dashboard overview retrieved',
      data: {
        systemOverview: {
          totalUsers,
          totalCustomers,
          totalStaff,
          systemStatus: 'Operational',
          environment: process.env.NODE_ENV || 'development',
        },
        previewMetrics: {
          todayOrders: { value: 0, status: 'Preview' },
          todayRevenue: { value: '$0.00', status: 'Preview' },
          activeTables: { value: 0, status: 'Preview' },
          inventoryAlerts: { value: 0, status: 'Preview' },
        },
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
};
