import { Response, NextFunction } from 'express';
import { Order, OrderStatus } from '../models/Order.js';
import { AuthenticatedRequest } from '../types/index.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';
import { orderEventsService } from '../services/orderEvents.service.js';
import { NotificationService } from '../services/notification.service.js';
import { AuditService } from '../services/audit.service.js';

export const getKitchenOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const activeStatuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'];
    const orders = await Order.find({ status: { $in: activeStatuses } })
      .populate('tableId', 'tableNumber capacity location')
      .sort({ createdAt: 1 }); // Oldest first for kitchen queue

    res.status(200).json({
      success: true,
      message: 'Kitchen orders retrieved successfully',
      data: { orders },
    });
  } catch (error) {
    next(error);
  }
};

export const updateKitchenOrderStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['PREPARING', 'READY', 'COMPLETED'].includes(status)) {
      throw new BadRequestError('Invalid status for kitchen order');
    }

    const order = await Order.findById(id).populate('tableId', 'tableNumber');
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    const oldStatus = order.status;
    const newStatus = status as OrderStatus;

    // Kitchen state machine guard checks
    const validTransitions: Record<string, OrderStatus[]> = {
      PENDING: ['CONFIRMED', 'PREPARING'],
      CONFIRMED: ['PREPARING'],
      PREPARING: ['READY'],
      READY: ['COMPLETED'],
    };

    if (!validTransitions[oldStatus]?.includes(newStatus)) {
      throw new BadRequestError(`Invalid kitchen status transition from ${oldStatus} to ${newStatus}`);
    }

    order.status = newStatus;
    await order.save();

    // Audit Log
    await AuditService.log({
      actorId: req.user?.id,
      actorRole: req.user?.role,
      action: 'KITCHEN_ORDER_STATUS_CHANGED',
      resourceType: 'ORDER',
      resourceId: order._id.toString(),
      metadata: { orderNumber: order.orderNumber, oldStatus, newStatus },
    });

    // Real-time Event Emission
    orderEventsService.emitOrderStatusChanged({
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      status: newStatus,
      updatedAt: order.updatedAt.toISOString(),
    });

    // Send Customer In-App Notification
    let notificationType: any = 'ORDER_PREPARING';
    let title = `Order #${order.orderNumber} is Preparing`;
    let message = 'The kitchen has started preparing your order!';

    if (newStatus === 'READY') {
      notificationType = 'ORDER_READY';
      title = `Order #${order.orderNumber} is Ready!`;
      message = 'Your order is ready to be served / picked up.';
    } else if (newStatus === 'COMPLETED') {
      notificationType = 'ORDER_COMPLETED';
      title = `Order #${order.orderNumber} Completed`;
      message = 'Thank you for dining with CaféFlow!';
    }

    await NotificationService.createNotification({
      userId: order.customerId.toString(),
      type: notificationType,
      title,
      message,
      metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
    });

    res.status(200).json({
      success: true,
      message: `Kitchen order status updated to ${newStatus}`,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};
