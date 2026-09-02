import { Response, NextFunction } from 'express';
import { Reservation, ReservationStatus } from '../models/Reservation.js';
import { ReservationAvailabilityService } from '../services/reservationAvailability.service.js';
import { TableStatusService } from '../services/tableStatus.service.js';
import { Table } from '../models/Table.js';
import { AuthenticatedRequest } from '../types/index.js';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/errors.js';
import { AuditService } from '../services/audit.service.js';
import { reservationEventsService } from '../services/reservationEvents.service.js';
import { NotificationService } from '../services/notification.service.js';

export const getAvailability = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { date, startTime, partySize } = req.query;

    if (!date || !startTime || !partySize) {
      throw new BadRequestError('date, startTime, and partySize are required parameters');
    }

    const start = new Date(startTime as string);
    if (isNaN(start.getTime())) {
      throw new BadRequestError('Invalid startTime timestamp');
    }

    const party = Number(partySize);
    if (isNaN(party) || party < 1) {
      throw new BadRequestError('partySize must be a positive number');
    }

    const availableTables = await ReservationAvailabilityService.findAvailableTables(
      date as string,
      start,
      party
    );

    res.status(200).json({
      success: true,
      message: 'Available tables retrieved successfully',
      data: {
        date,
        startTime: start.toISOString(),
        endTime: ReservationAvailabilityService.getEndTime(start).toISOString(),
        partySize: party,
        availableTables,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createReservation = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new BadRequestError('User authentication required');
    }

    const { tableId, date, startTime, partySize, notes, phone } = req.body;

    if (!tableId || !date || !startTime || !partySize) {
      throw new BadRequestError('tableId, date, startTime, and partySize are required');
    }

    const start = new Date(startTime);
    if (isNaN(start.getTime())) {
      throw new BadRequestError('Invalid startTime timestamp');
    }

    const { reservation, table } = await ReservationAvailabilityService.createReservation({
      customerId: req.user.id,
      tableId,
      date,
      startTime: start,
      partySize: Number(partySize),
      customerSnapshot: {
        name: req.user.email.split('@')[0], // Default name
        email: req.user.email,
        phone: phone || '',
      },
      notes: notes || '',
    });

    // Update table status to RESERVED
    await TableStatusService.updateStatus(table._id.toString(), 'RESERVED', {
      id: req.user.id,
      role: req.user.role,
    });

    // Notification
    await NotificationService.createNotification({
      userId: req.user.id,
      type: 'RESERVATION_CONFIRMED',
      title: 'Reservation Confirmed',
      message: `Your reservation #${reservation.reservationNumber} for Table ${table.tableNumber} on ${date} is confirmed!`,
      metadata: { reservationId: reservation._id.toString() },
    });

    // Socket Event
    reservationEventsService.emitReservationCreated(
      {
        reservationId: reservation._id.toString(),
        reservationNumber: reservation.reservationNumber,
        tableId: table._id.toString(),
        tableNumber: table.tableNumber,
        status: reservation.status,
        date: reservation.date,
        startTime: reservation.startTime.toISOString(),
      },
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: 'Reservation created successfully',
      data: { reservation, table },
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerReservations = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) throw new ForbiddenError('Authentication required');

    const reservations = await Reservation.find({ customerId: req.user.id })
      .populate('tableId', 'tableNumber capacity location status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Reservations retrieved successfully',
      data: { reservations },
    });
  } catch (error) {
    next(error);
  }
};

export const getReservationById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const reservation = await Reservation.findById(id).populate('tableId', 'tableNumber capacity location');

    if (!reservation) {
      throw new NotFoundError('Reservation not found');
    }

    if (req.user?.role === 'CUSTOMER' && reservation.customerId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only view your own reservations');
    }

    res.status(200).json({
      success: true,
      message: 'Reservation details retrieved successfully',
      data: { reservation },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelReservation = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const reservation = await Reservation.findById(id);

    if (!reservation) {
      throw new NotFoundError('Reservation not found');
    }

    if (req.user?.role === 'CUSTOMER' && reservation.customerId.toString() !== req.user.id) {
      throw new ForbiddenError('You can only cancel your own reservations');
    }

    if (['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(reservation.status)) {
      throw new BadRequestError(`Cannot cancel a reservation that is already ${reservation.status}`);
    }

    reservation.status = 'CANCELLED';
    await reservation.save();

    // Release table status if it was RESERVED
    const table = await Table.findById(reservation.tableId);
    if (table && table.status === 'RESERVED') {
      await TableStatusService.updateStatus(table._id.toString(), 'AVAILABLE', {
        id: req.user?.id || '',
        role: req.user?.role || '',
      });
    }

    await AuditService.log({
      actorId: req.user?.id,
      actorRole: req.user?.role,
      action: 'RESERVATION_CANCELLED',
      resourceType: 'RESERVATION',
      resourceId: reservation._id.toString(),
      metadata: { reservationNumber: reservation.reservationNumber },
    });

    reservationEventsService.emitReservationUpdated(
      {
        reservationId: reservation._id.toString(),
        reservationNumber: reservation.reservationNumber,
        tableId: reservation.tableId.toString(),
        status: 'CANCELLED',
        date: reservation.date,
        startTime: reservation.startTime.toISOString(),
      },
      reservation.customerId.toString()
    );

    res.status(200).json({
      success: true,
      message: 'Reservation cancelled successfully',
      data: { reservation },
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminReservations = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { date, status, search } = req.query;
    const filter: any = {};

    if (date) filter.date = date;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { reservationNumber: { $regex: search, $options: 'i' } },
        { 'customerSnapshot.name': { $regex: search, $options: 'i' } },
        { 'customerSnapshot.email': { $regex: search, $options: 'i' } },
      ];
    }

    const reservations = await Reservation.find(filter)
      .populate('tableId', 'tableNumber capacity location status')
      .populate('customerId', 'name email phone')
      .sort({ startTime: -1 });

    res.status(200).json({
      success: true,
      message: 'Admin reservations retrieved successfully',
      data: { reservations },
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdminReservationStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['PENDING', 'CONFIRMED', 'SEATED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(status)) {
      throw new BadRequestError('Invalid reservation status');
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      throw new NotFoundError('Reservation not found');
    }

    const oldStatus = reservation.status;
    const newStatus = status as ReservationStatus;

    // State machine guard validation
    const validTransitions: Record<ReservationStatus, ReservationStatus[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['SEATED', 'CANCELLED', 'NO_SHOW'],
      SEATED: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      CANCELLED: [],
      NO_SHOW: [],
    };

    if (!validTransitions[oldStatus].includes(newStatus)) {
      throw new BadRequestError(`Invalid reservation status transition from ${oldStatus} to ${newStatus}`);
    }

    reservation.status = newStatus;
    await reservation.save();

    // Sync Table Status
    const table = await Table.findById(reservation.tableId);
    if (table) {
      if (newStatus === 'CONFIRMED') {
        await TableStatusService.updateStatus(table._id.toString(), 'RESERVED', {
          id: req.user?.id || '',
          role: req.user?.role || '',
        });
      } else if (newStatus === 'SEATED') {
        await TableStatusService.updateStatus(table._id.toString(), 'OCCUPIED', {
          id: req.user?.id || '',
          role: req.user?.role || '',
        });
      } else if (newStatus === 'COMPLETED') {
        await TableStatusService.updateStatus(table._id.toString(), 'CLEANING', {
          id: req.user?.id || '',
          role: req.user?.role || '',
        });
      } else if (['CANCELLED', 'NO_SHOW'].includes(newStatus)) {
        if (['RESERVED', 'OCCUPIED'].includes(table.status)) {
          await TableStatusService.updateStatus(table._id.toString(), 'AVAILABLE', {
            id: req.user?.id || '',
            role: req.user?.role || '',
          });
        }
      }
    }

    await AuditService.log({
      actorId: req.user?.id,
      actorRole: req.user?.role,
      action: 'RESERVATION_STATUS_CHANGED',
      resourceType: 'RESERVATION',
      resourceId: reservation._id.toString(),
      metadata: { oldStatus, newStatus },
    });

    reservationEventsService.emitReservationUpdated(
      {
        reservationId: reservation._id.toString(),
        reservationNumber: reservation.reservationNumber,
        tableId: reservation.tableId.toString(),
        tableNumber: table?.tableNumber,
        status: newStatus,
        date: reservation.date,
        startTime: reservation.startTime.toISOString(),
      },
      reservation.customerId.toString()
    );

    res.status(200).json({
      success: true,
      message: `Reservation status updated to ${newStatus}`,
      data: { reservation },
    });
  } catch (error) {
    next(error);
  }
};
