import { getIO } from '../socket/socket.server.js';
import {
  OrderCreatedPayload,
  OrderStatusChangedPayload,
} from '../socket/socket.types.js';

export class OrderEventsService {
  public emitOrderCreated(payload: OrderCreatedPayload) {
    const io = getIO();
    if (!io) return;

    // Broadcast to kitchen staff room
    io.to('kitchen').emit('order.created', payload);
    
    // Broadcast to admin orders room
    io.to('admin:orders').emit('order.created', payload);

    // Broadcast to order-specific room
    io.to(`order:${payload.orderId}`).emit('order.created', payload);
  }

  public emitOrderStatusChanged(payload: OrderStatusChangedPayload) {
    const io = getIO();
    if (!io) return;

    const eventName = `order.${payload.status.toLowerCase()}` as
      | 'order.preparing'
      | 'order.ready'
      | 'order.completed'
      | 'order.cancelled';

    // Broadcast to kitchen
    io.to('kitchen').emit(eventName, payload);

    // Broadcast to admin dashboard
    io.to('admin:orders').emit(eventName, payload);

    // Broadcast to customer watching this specific order
    io.to(`order:${payload.orderId}`).emit(eventName, payload);
  }
}

export const orderEventsService = new OrderEventsService();
