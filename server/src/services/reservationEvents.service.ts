import { getIO } from '../socket/socket.server.js';
import { ReservationUpdatedPayload } from '../socket/socket.types.js';

export class ReservationEventsService {
  public emitReservationCreated(payload: ReservationUpdatedPayload, customerId?: string) {
    const io = getIO();
    if (!io) return;

    io.to('admin:orders').emit('reservation.created', payload);
    if (customerId) {
      io.to(`user:${customerId}`).emit('reservation.created', payload);
    }
  }

  public emitReservationUpdated(payload: ReservationUpdatedPayload, customerId?: string) {
    const io = getIO();
    if (!io) return;

    io.to('admin:orders').emit('reservation.updated', payload);
    if (customerId) {
      io.to(`user:${customerId}`).emit('reservation.updated', payload);
    }
  }
}

export const reservationEventsService = new ReservationEventsService();
