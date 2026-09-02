import { getIO } from '../socket/socket.server.js';
import { TableStatusChangedPayload } from '../socket/socket.types.js';

export class TableEventsService {
  public emitTableStatusChanged(payload: TableStatusChangedPayload) {
    const io = getIO();
    if (!io) return;

    // Emit to admin operational rooms and table room
    io.to('admin:orders').emit('table.updated', payload);
    io.to('kitchen').emit('table.updated', payload);
    io.to(`table:${payload.tableId}`).emit('table.updated', payload);
  }
}

export const tableEventsService = new TableEventsService();
