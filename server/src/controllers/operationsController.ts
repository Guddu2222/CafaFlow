import { Response, NextFunction } from 'express';
import { Order } from '../models/Order.js';
import { Table } from '../models/Table.js';
import { Reservation } from '../models/Reservation.js';
import { AuthenticatedRequest } from '../types/index.js';

export const getOperationsSummary = async (_req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    const [
      activeOrdersCount,
      preparingCount,
      readyCount,
      occupiedTablesCount,
      totalActiveTablesCount,
      reservationsTodayCount,
    ] = await Promise.all([
      Order.countDocuments({ status: { $in: ['CONFIRMED', 'PREPARING', 'READY'] } }),
      Order.countDocuments({ status: 'PREPARING' }),
      Order.countDocuments({ status: 'READY' }),
      Table.countDocuments({ status: 'OCCUPIED', active: true }),
      Table.countDocuments({ active: true }),
      Reservation.countDocuments({ date: todayStr, status: { $ne: 'CANCELLED' } }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Operations summary retrieved successfully',
      data: {
        activeOrders: activeOrdersCount,
        preparingOrders: preparingCount,
        readyOrders: readyCount,
        occupiedTables: occupiedTablesCount,
        totalTables: totalActiveTablesCount,
        reservationsToday: reservationsTodayCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
