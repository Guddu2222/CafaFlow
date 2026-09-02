import { Response, NextFunction } from 'express';
import QRCode from 'qrcode';
import crypto from 'crypto';
import { Table, TableStatus, TableLocation } from '../models/Table.js';
import { TableStatusService } from '../services/tableStatus.service.js';
import { AuthenticatedRequest } from '../types/index.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';
import { env } from '../config/env.js';
import { AuditService } from '../services/audit.service.js';

export const getTables = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { location, status, active } = req.query;
    const filter: any = {};

    if (location) filter.location = location;
    if (status) filter.status = status;
    if (active !== undefined) filter.active = active === 'true';

    const tables = await Table.find(filter).sort({ tableNumber: 1 });

    res.status(200).json({
      success: true,
      message: 'Tables retrieved successfully',
      data: { tables },
    });
  } catch (error) {
    next(error);
  }
};

export const getTableById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const table = await Table.findById(id);
    if (!table) {
      throw new NotFoundError('Table not found');
    }

    res.status(200).json({
      success: true,
      message: 'Table details retrieved successfully',
      data: { table },
    });
  } catch (error) {
    next(error);
  }
};

export const createTable = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { tableNumber, capacity, location } = req.body;

    if (!tableNumber || !capacity) {
      throw new BadRequestError('Table number and capacity are required');
    }

    const existing = await Table.findOne({ tableNumber: tableNumber.toString().trim() });
    if (existing) {
      throw new BadRequestError(`Table number '${tableNumber}' already exists`);
    }

    // Generate safe public token e.g. cf_tbl_a1b2c3d4e5
    const tokenHex = crypto.randomBytes(8).toString('hex');
    const publicToken = `cf_tbl_${tokenHex}`;
    const qrUrl = `${env.CLIENT_URL}/qr/table/${publicToken}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrUrl);

    const table = await Table.create({
      tableNumber: tableNumber.toString().trim(),
      capacity: Number(capacity),
      location: (location as TableLocation) || 'INDOOR',
      status: 'AVAILABLE',
      publicToken,
      qrCode: qrCodeDataUrl,
      active: true,
    });

    await AuditService.log({
      actorId: req.user?.id,
      actorRole: req.user?.role,
      action: 'TABLE_CREATED',
      resourceType: 'TABLE',
      resourceId: table._id.toString(),
      metadata: { tableNumber: table.tableNumber, capacity: table.capacity },
    });

    res.status(201).json({
      success: true,
      message: 'Table created successfully',
      data: { table },
    });
  } catch (error) {
    next(error);
  }
};

export const updateTable = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { capacity, location, active } = req.body;

    const table = await Table.findById(id);
    if (!table) {
      throw new NotFoundError('Table not found');
    }

    if (capacity !== undefined) table.capacity = Number(capacity);
    if (location !== undefined) table.location = location;
    if (active !== undefined) {
      table.active = Boolean(active);
      if (!table.active) {
        table.status = 'INACTIVE';
      } else if (table.status === 'INACTIVE') {
        table.status = 'AVAILABLE';
      }
    }

    await table.save();

    await AuditService.log({
      actorId: req.user?.id,
      actorRole: req.user?.role,
      action: 'TABLE_UPDATED',
      resourceType: 'TABLE',
      resourceId: table._id.toString(),
      metadata: { capacity: table.capacity, location: table.location, active: table.active },
    });

    res.status(200).json({
      success: true,
      message: 'Table updated successfully',
      data: { table },
    });
  } catch (error) {
    next(error);
  }
};

export const updateTableStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'INACTIVE'].includes(status)) {
      throw new BadRequestError('Invalid table status provided');
    }

    const table = await TableStatusService.updateStatus(id, status as TableStatus, {
      id: req.user?.id || '',
      role: req.user?.role || '',
    });

    res.status(200).json({
      success: true,
      message: `Table status updated to ${status}`,
      data: { table },
    });
  } catch (error) {
    next(error);
  }
};

export const generateTableQr = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const table = await Table.findById(id);
    if (!table) {
      throw new NotFoundError('Table not found');
    }

    const tokenHex = crypto.randomBytes(8).toString('hex');
    table.publicToken = `cf_tbl_${tokenHex}`;
    const qrUrl = `${env.CLIENT_URL}/qr/table/${table.publicToken}`;
    table.qrCode = await QRCode.toDataURL(qrUrl);
    await table.save();

    res.status(200).json({
      success: true,
      message: 'Table QR code regenerated successfully',
      data: { table },
    });
  } catch (error) {
    next(error);
  }
};
