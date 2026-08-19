import { PaymentStatus } from '../models/Payment.js';
import { BadRequestError } from '../utils/errors.js';

export class PaymentStatusService {
  private readonly ALLOWED_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
    PENDING: ['PROCESSING', 'PAID', 'FAILED', 'CANCELLED'],
    PROCESSING: ['PAID', 'FAILED', 'CANCELLED'],
    FAILED: ['PENDING', 'CANCELLED'],
    PAID: ['REFUND_PENDING'],
    REFUND_PENDING: ['REFUNDED', 'PAID'],
    REFUNDED: [], // Terminal state
    CANCELLED: [], // Terminal state
  };

  validateTransition(currentStatus: PaymentStatus, targetStatus: PaymentStatus): void {
    if (currentStatus === targetStatus) {
      return;
    }

    const allowed = this.ALLOWED_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(targetStatus)) {
      throw new BadRequestError(
        `Invalid payment status transition from '${currentStatus}' to '${targetStatus}'.`
      );
    }
  }

  canRetry(currentStatus: PaymentStatus): boolean {
    return currentStatus === 'FAILED';
  }

  canRefund(currentStatus: PaymentStatus): boolean {
    return currentStatus === 'PAID';
  }
}

export const paymentStatusService = new PaymentStatusService();
