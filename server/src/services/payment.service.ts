import { Payment, IPayment, PaymentStatus } from '../models/Payment.js';
import { Refund, IRefund } from '../models/Refund.js';
import { PaymentEvent } from '../models/PaymentEvent.js';
import { Order } from '../models/Order.js';
import { IPaymentProvider } from './paymentProvider.interface.js';
import { razorpayProvider } from './razorpay.provider.js';
import { mockPaymentProvider } from './mockPayment.provider.js';
import { paymentStatusService } from './paymentStatus.service.js';
import { invoiceService } from './invoice.service.js';
import { NotificationService } from './notification.service.js';
import { NotFoundError, BadRequestError, ForbiddenError, ConflictError } from '../utils/errors.js';
import { Types } from 'mongoose';
import crypto from 'crypto';

export interface ICreatePaymentOrderInput {
  orderId: string;
}

export interface IVerifyPaymentInput {
  orderId: string;
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface IRefundPaymentInput {
  paymentId: string;
  amount?: number;
  reason?: string;
}

export interface IPaymentQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: PaymentStatus;
}

export class PaymentService {
  /**
   * Helper to resolve active payment provider (Razorpay vs Mock)
   */
  private getProvider(): IPaymentProvider {
    if (process.env.NODE_ENV === 'test' || process.env.PAYMENT_MODE === 'mock' || !process.env.RAZORPAY_KEY_SECRET) {
      return mockPaymentProvider;
    }
    return razorpayProvider;
  }

  /**
   * Server-authoritative Payment Order Creation
   */
  async createPaymentOrder(orderId: string, userId: string) {
    let order;
    if (Types.ObjectId.isValid(orderId)) {
      order = await Order.findById(orderId);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: orderId });
    }
    if (!order) {
      throw new NotFoundError('Order not found for payment creation.');
    }

    if (order.customerId.toString() !== userId) {
      throw new ForbiddenError('You are not authorized to initiate payment for this order.');
    }

    if (order.paymentStatus === 'PAID') {
      throw new BadRequestError('This order has already been paid for.');
    }

    if (order.status === 'CANCELLED') {
      throw new BadRequestError('Cannot pay for a cancelled order.');
    }

    const provider = this.getProvider();
    const result = await provider.createPaymentOrder({
      amount: order.pricing.total,
      currency: 'INR',
      receiptId: order.orderNumber,
    });

    let payment = await Payment.findOne({ orderId: order._id, status: 'PENDING' });
    if (!payment) {
      payment = await Payment.create({
        orderId: order._id,
        customerId: order.customerId,
        provider: provider.name as any,
        providerOrderId: result.providerOrderId,
        amount: order.pricing.total,
        currency: 'INR',
        status: 'PENDING',
        method: 'UNKNOWN',
      });
    } else {
      payment.providerOrderId = result.providerOrderId;
      payment.provider = provider.name as any;
      await payment.save();
    }

    return {
      paymentId: payment._id,
      orderId: order._id,
      orderNumber: order.orderNumber,
      provider: provider.name,
      providerOrderId: result.providerOrderId,
      amount: order.pricing.total,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mockkey12345',
      customerSnapshot: order.customerSnapshot,
    };
  }

  /**
   * Server Verification of Payment Signature
   */
  async verifyPayment(input: IVerifyPaymentInput, userId: string) {
    let order;
    if (Types.ObjectId.isValid(input.orderId)) {
      order = await Order.findById(input.orderId);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: input.orderId });
    }
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    if (order.customerId.toString() !== userId) {
      throw new ForbiddenError('Unauthorized payment verification attempt.');
    }

    let payment = await Payment.findOne({
      orderId: order._id,
      providerOrderId: input.providerOrderId,
    });

    if (!payment) {
      payment = await Payment.findOne({ orderId: order._id });
    }

    if (!payment) {
      throw new NotFoundError('Payment record not found.');
    }

    if (payment.status === 'PAID') {
      return payment;
    }

    const provider = this.getProvider();
    const isValid = provider.verifySignature({
      providerOrderId: input.providerOrderId,
      providerPaymentId: input.providerPaymentId,
      signature: input.signature,
    });

    if (!isValid) {
      payment.status = 'FAILED';
      payment.failureReason = 'Invalid cryptographic signature';
      await payment.save();
      throw new BadRequestError('Payment signature verification failed.');
    }

    payment.status = 'PAID';
    payment.providerPaymentId = input.providerPaymentId;
    payment.providerSignature = input.signature;
    payment.paidAt = new Date();
    await payment.save();

    order.paymentStatus = 'PAID';
    if (order.status === 'PENDING') {
      order.status = 'CONFIRMED';
    }
    await order.save();

    await invoiceService.generateInvoice(order._id);
    await NotificationService.createNotification({
      userId: order.customerId.toString(),
      type: 'PAYMENT_SUCCESS',
      title: 'Payment Successful',
      message: `Payment of ₹${order.pricing.total} received for Order #${order.orderNumber}.`,
      metadata: { orderId: order._id.toString() },
    });

    return payment;
  }

  /**
   * Idempotent Webhook Handler
   */
  async handleWebhook(rawPayload: string, signature: string) {
    const provider = this.getProvider();
    const isValid = provider.verifyWebhookSignature(rawPayload, signature);

    if (!isValid) {
      throw new BadRequestError('Invalid webhook signature.');
    }

    const event = JSON.parse(rawPayload);
    const eventId = event.event_id || event.id || `evt_${Date.now()}`;
    const eventType = event.event || 'payment.captured';

    // Check Idempotency
    const existingEvent = await PaymentEvent.findOne({ eventId });
    if (existingEvent && existingEvent.processed) {
      return { success: true, message: 'Event already processed' };
    }

    const payloadHash = crypto.createHash('sha256').update(rawPayload).digest('hex');

    const paymentEvent = await PaymentEvent.create({
      provider: provider.name,
      eventId,
      eventType,
      payloadHash,
      processed: false,
    });

    if (eventType === 'payment.captured' || eventType === 'order.paid') {
      const payloadEntity = event.payload?.payment?.entity || event.payload?.order?.entity || {};
      const providerOrderId = payloadEntity.order_id;
      const providerPaymentId = payloadEntity.id;

      if (providerOrderId) {
        const payment = await Payment.findOne({ providerOrderId });
        if (payment && payment.status !== 'PAID') {
          payment.status = 'PAID';
          payment.providerPaymentId = providerPaymentId || payment.providerPaymentId;
          payment.paidAt = new Date();
          await payment.save();

          const order = await Order.findById(payment.orderId);
          if (order) {
            order.paymentStatus = 'PAID';
            if (order.status === 'PENDING') {
              order.status = 'CONFIRMED';
            }
            await order.save();
            await invoiceService.generateInvoice(order._id);
          }
        }
      }
    } else if (eventType === 'payment.failed') {
      const payloadEntity = event.payload?.payment?.entity || {};
      const providerOrderId = payloadEntity.order_id;
      if (providerOrderId) {
        const payment = await Payment.findOne({ providerOrderId });
        if (payment && payment.status === 'PENDING') {
          payment.status = 'FAILED';
          payment.failureReason = payloadEntity.error_description || 'Payment failed at gateway';
          await payment.save();
        }
      }
    }

    paymentEvent.processed = true;
    paymentEvent.processedAt = new Date();
    await paymentEvent.save();

    return { success: true, message: 'Webhook processed successfully' };
  }

  /**
   * Payment Retry
   */
  async retryPayment(orderId: string, userId: string) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    if (order.customerId.toString() !== userId) {
      throw new ForbiddenError('Unauthorized payment retry attempt.');
    }

    const existingPayment = await Payment.findOne({ orderId: order._id });
    if (!existingPayment) {
      return this.createPaymentOrder(orderId, userId);
    }

    if (!paymentStatusService.canRetry(existingPayment.status)) {
      throw new BadRequestError(`Cannot retry payment with status '${existingPayment.status}'.`);
    }

    existingPayment.status = 'PENDING';
    existingPayment.failureReason = '';
    await existingPayment.save();

    return this.createPaymentOrder(orderId, userId);
  }

  async getCustomerPayments(customerId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const filter = { customerId: new Types.ObjectId(customerId) };

    const totalItems = await Payment.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const payments = await Payment.find(filter)
      .populate('orderId', 'orderNumber status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      payments,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async getPaymentById(paymentId: string, userId: string, userRole: string) {
    const payment = await Payment.findById(paymentId).populate('orderId', 'orderNumber status items');
    if (!payment) {
      throw new NotFoundError('Payment not found.');
    }

    const isStaffOrAdmin = ['ADMIN', 'MANAGER', 'STAFF'].includes(userRole);
    if (!isStaffOrAdmin && payment.customerId.toString() !== userId) {
      throw new ForbiddenError('You are not authorized to view this payment.');
    }

    return payment;
  }

  async getAdminPayments(options: IPaymentQueryOptions) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 15));
    const skip = (page - 1) * limit;

    const filter: any = {};

    if (options.status) {
      filter.status = options.status;
    }

    const totalItems = await Payment.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const payments = await Payment.find(filter)
      .populate('orderId', 'orderNumber status')
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      payments,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  /**
   * Admin Refund Processing
   */
  async refundPayment(input: IRefundPaymentInput, adminUserId: string) {
    const payment = await Payment.findById(input.paymentId);
    if (!payment) {
      throw new NotFoundError('Payment not found.');
    }

    if (!paymentStatusService.canRefund(payment.status)) {
      throw new BadRequestError(`Cannot refund payment with status '${payment.status}'.`);
    }

    paymentStatusService.validateTransition(payment.status, 'REFUND_PENDING');
    payment.status = 'REFUND_PENDING';
    await payment.save();

    const refundAmount = input.amount || payment.amount;

    const refund = await Refund.create({
      paymentId: payment._id,
      orderId: payment.orderId,
      amount: refundAmount,
      currency: payment.currency,
      status: 'PENDING',
      reason: input.reason || 'Admin initiated refund',
      initiatedBy: new Types.ObjectId(adminUserId),
    });

    const provider = this.getProvider();
    const result = await provider.processRefund({
      providerPaymentId: payment.providerPaymentId || payment.providerOrderId,
      amount: refundAmount,
      currency: payment.currency,
      reason: input.reason,
    });

    refund.providerRefundId = result.providerRefundId;
    refund.status = 'COMPLETED';
    await refund.save();

    payment.status = 'REFUNDED';
    payment.refundedAt = new Date();
    await payment.save();

    const order = await Order.findById(payment.orderId);
    if (order) {
      order.paymentStatus = 'REFUNDED';
      await order.save();
    }

    return {
      payment,
      refund,
    };
  }
}

export const paymentService = new PaymentService();
