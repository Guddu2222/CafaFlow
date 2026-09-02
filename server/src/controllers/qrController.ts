import { Request, Response, NextFunction } from 'express';
import { Table } from '../models/Table.js';
import { TableSessionService } from '../services/tableSession.service.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';

export const resolveQrToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token } = req.params;

    if (!token) {
      throw new BadRequestError('QR table token is required');
    }

    const table = await Table.findOne({ publicToken: token });
    if (!table) {
      throw new NotFoundError('Invalid QR code. Table not found.');
    }

    if (!table.active || table.status === 'INACTIVE') {
      throw new BadRequestError('This table is currently inactive or unavailable for ordering');
    }

    // Get or create active session for table
    const tableSession = await TableSessionService.getOrCreateActiveSession(table._id);

    res.status(200).json({
      success: true,
      message: 'QR table context resolved successfully',
      data: {
        cafeName: 'CaféFlow',
        table: {
          id: table._id.toString(),
          tableNumber: table.tableNumber,
          capacity: table.capacity,
          location: table.location,
          status: table.status,
          publicToken: table.publicToken,
        },
        tableSession: {
          id: tableSession._id.toString(),
          sessionId: tableSession.sessionId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
