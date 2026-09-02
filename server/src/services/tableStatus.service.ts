import { Table, TableStatus } from '../models/Table.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';
import { AuditService } from './audit.service.js';
import { tableEventsService } from './tableEvents.service.js';

export class TableStatusService {
  /**
   * Centralized authority for changing table status with state transition validation
   */
  public static async updateStatus(
    tableId: string,
    newStatus: TableStatus,
    actor?: { id: string; role: string }
  ) {
    const table = await Table.findById(tableId);
    if (!table) {
      throw new NotFoundError('Table not found');
    }

    const oldStatus = table.status;
    if (oldStatus === newStatus) {
      return table;
    }

    // State machine guard checks
    if (!table.active && newStatus !== 'INACTIVE') {
      throw new BadRequestError('Cannot change status of an inactive table without activating it first');
    }

    table.status = newStatus;
    await table.save();

    // Audit log
    await AuditService.log({
      actorId: actor?.id,
      actorRole: actor?.role,
      action: 'TABLE_STATUS_CHANGED',
      resourceType: 'TABLE',
      resourceId: table._id.toString(),
      metadata: { tableNumber: table.tableNumber, oldStatus, newStatus },
    });

    // Real-time Socket Event Emission
    tableEventsService.emitTableStatusChanged({
      tableId: table._id.toString(),
      tableNumber: table.tableNumber,
      oldStatus,
      newStatus,
    });

    return table;
  }
}
