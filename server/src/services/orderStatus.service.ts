import { OrderStatus } from '../models/Order.js';
import { BadRequestError } from '../utils/errors.js';

export class OrderStatusService {
  private readonly ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PREPARING', 'CANCELLED'],
    PREPARING: ['READY'],
    READY: ['COMPLETED'],
    COMPLETED: [], // Terminal state
    CANCELLED: [], // Terminal state
  };

  validateTransition(currentStatus: OrderStatus, targetStatus: OrderStatus): void {
    if (currentStatus === targetStatus) {
      return; // No-op, same status
    }

    const allowedNextStatuses = this.ALLOWED_TRANSITIONS[currentStatus] || [];
    if (!allowedNextStatuses.includes(targetStatus)) {
      throw new BadRequestError(
        `Invalid order status transition from '${currentStatus}' to '${targetStatus}'.`
      );
    }
  }

  canCustomerCancel(currentStatus: OrderStatus): boolean {
    return currentStatus === 'PENDING';
  }
}

export const orderStatusService = new OrderStatusService();
