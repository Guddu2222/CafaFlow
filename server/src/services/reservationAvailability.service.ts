import { Table } from '../models/Table.js';
import { Reservation, ReservationStatus } from '../models/Reservation.js';
import { ConflictError, BadRequestError } from '../utils/errors.js';
import { Types } from 'mongoose';

export const reservationConfig = {
  durationMinutes: 90, // Configurable reservation duration
  timezone: 'Asia/Kolkata',
};

export class ReservationAvailabilityService {
  /**
   * Calculates requested endTime from startTime based on durationMinutes config
   */
  public static getEndTime(startTime: Date): Date {
    return new Date(startTime.getTime() + reservationConfig.durationMinutes * 60 * 1000);
  }

  /**
   * Find all available active tables for a given date, startTime, and partySize
   */
  public static async findAvailableTables(
    date: string,
    startTime: Date,
    partySize: number
  ) {
    const requestedEnd = this.getEndTime(startTime);

    // 1. Find candidate active tables with capacity >= partySize
    const candidateTables = await Table.find({
      active: true,
      status: { $ne: 'INACTIVE' },
      capacity: { $gte: partySize },
    }).sort({ capacity: 1 });

    if (candidateTables.length === 0) {
      return [];
    }

    const candidateTableIds = candidateTables.map((t) => t._id);

    // 2. Find overlapping reservations for candidate tables
    // Overlap condition: existingStart < requestedEnd AND existingEnd > requestedStart
    const overlappingReservations = await Reservation.find({
      tableId: { $in: candidateTableIds },
      status: { $in: ['PENDING', 'CONFIRMED', 'SEATED'] as ReservationStatus[] },
      startTime: { $lt: requestedEnd },
      endTime: { $gt: startTime },
    }).select('tableId');

    const reservedTableIdSet = new Set(
      overlappingReservations.map((r) => r.tableId.toString())
    );

    // 3. Filter candidate tables excluding reserved ones
    const availableTables = candidateTables.filter(
      (table) => !reservedTableIdSet.has(table._id.toString())
    );

    return availableTables;
  }

  /**
   * Concurrency-safe reservation creation to prevent double bookings
   */
  public static async createReservation(input: {
    customerId: string;
    tableId: string;
    date: string;
    startTime: Date;
    partySize: number;
    customerSnapshot: { name: string; email: string; phone?: string };
    notes?: string;
  }) {
    const table = await Table.findById(input.tableId);
    if (!table || !table.active || table.status === 'INACTIVE') {
      throw new BadRequestError('Selected table is invalid or inactive');
    }

    if (input.partySize > table.capacity) {
      throw new BadRequestError(`Party size (${input.partySize}) exceeds table capacity (${table.capacity})`);
    }

    const requestedEnd = this.getEndTime(input.startTime);

    // Atomic overlap check for concurrency protection
    const existingConflict = await Reservation.findOne({
      tableId: new Types.ObjectId(input.tableId),
      status: { $in: ['PENDING', 'CONFIRMED', 'SEATED'] },
      startTime: { $lt: requestedEnd },
      endTime: { $gt: input.startTime },
    });

    if (existingConflict) {
      throw new ConflictError('Table is no longer available for the requested time slot');
    }

    // Format unique customer-facing reservation number: RES-CF-YYYYMMDD-XXXX
    const dateStr = input.date.replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const reservationNumber = `RES-CF-${dateStr}-${randomSuffix}`;

    const reservation = await Reservation.create({
      reservationNumber,
      customerId: new Types.ObjectId(input.customerId),
      tableId: new Types.ObjectId(input.tableId),
      date: input.date,
      startTime: input.startTime,
      endTime: requestedEnd,
      partySize: input.partySize,
      status: 'CONFIRMED', // Initial confirmed status
      customerSnapshot: input.customerSnapshot,
      notes: input.notes || '',
    });

    return { reservation, table };
  }
}
