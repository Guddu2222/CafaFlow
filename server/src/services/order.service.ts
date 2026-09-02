import { Order, IOrder, OrderType, OrderStatus, IOrderItemSnapshot, ISelectedCustomization } from '../models/Order.js';
import { MenuItem } from '../models/MenuItem.js';
import { User } from '../models/User.js';
import { pricingService } from './pricing.service.js';
import { orderStatusService } from './orderStatus.service.js';
import { NotFoundError, BadRequestError, ForbiddenError, ConflictError } from '../utils/errors.js';
import { Types } from 'mongoose';

import { Table } from '../models/Table.js';
import { TableSessionService } from './tableSession.service.js';
import { TableStatusService } from './tableStatus.service.js';
import { orderEventsService } from './orderEvents.service.js';
import { NotificationService } from './notification.service.js';

export interface ICartItemInput {
  menuItemId: string;
  quantity: number;
  selectedCustomizations?: Array<{ groupName: string; optionName: string }>;
}

export interface ICreateOrderInput {
  items: ICartItemInput[];
  orderType: OrderType;
  publicTableToken?: string;
  tableId?: string;
  deliveryAddress?: {
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    deliveryInstructions?: string;
  };
  notes?: string;
  idempotencyKey?: string;
}

export interface IOrderQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus;
  orderType?: OrderType;
}

export class OrderService {
  /**
   * Generates a unique, human-friendly order number format: CF-YYYYMMDD-XXXX
   */
  private generateOrderNumber(): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSeq = Math.floor(1000 + Math.random() * 9000);
    return `CF-${dateStr}-${randomSeq}`;
  }

  /**
   * Server-side authoritative cart validation & price calculation
   */
  async validateAndPriceCart(itemsInput: ICartItemInput[], orderType: OrderType) {
    const snapshotItems: IOrderItemSnapshot[] = [];
    let subtotal = 0;

    for (const itemInput of itemsInput) {
      if (!Types.ObjectId.isValid(itemInput.menuItemId)) {
        throw new BadRequestError(`Invalid menu item ID: ${itemInput.menuItemId}`);
      }

      const menuItem = await MenuItem.findById(itemInput.menuItemId);
      if (!menuItem) {
        throw new NotFoundError(`Menu item not found: ${itemInput.menuItemId}`);
      }

      if (!menuItem.isAvailable) {
        throw new BadRequestError(`Item '${menuItem.name}' is currently unavailable and cannot be ordered.`);
      }

      const validatedCustomizations: ISelectedCustomization[] = [];
      let customizationExtraPrice = 0;

      if (itemInput.selectedCustomizations && itemInput.selectedCustomizations.length > 0) {
        for (const selected of itemInput.selectedCustomizations) {
          const group = menuItem.customizationGroups.find((g) => g.name === selected.groupName);
          if (!group) {
            throw new BadRequestError(`Customization group '${selected.groupName}' does not exist for '${menuItem.name}'.`);
          }

          const option = group.options.find((o) => o.name === selected.optionName);
          if (!option) {
            throw new BadRequestError(
              `Option '${selected.optionName}' is not valid for group '${selected.groupName}' on '${menuItem.name}'.`
            );
          }

          customizationExtraPrice += option.priceModifier;
          validatedCustomizations.push({
            groupName: group.name,
            optionName: option.name,
            priceModifier: option.priceModifier,
          });
        }
      }

      const unitPrice = menuItem.price + customizationExtraPrice;
      const itemSubtotal = unitPrice * itemInput.quantity;
      subtotal += itemSubtotal;

      snapshotItems.push({
        menuItemId: menuItem._id as Types.ObjectId,
        name: menuItem.name,
        image: menuItem.image || '',
        basePrice: menuItem.price,
        unitPrice,
        quantity: itemInput.quantity,
        subtotal: itemSubtotal,
        selectedCustomizations: validatedCustomizations,
      });
    }

    const pricing = pricingService.calculatePricing({ subtotal, orderType });

    return {
      items: snapshotItems,
      pricing,
    };
  }

  /**
   * Authoritative order creation with idempotency check and Dine-In table session linking
   */
  async createOrder(customerId: string, input: ICreateOrderInput) {
    if (input.idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey });
      if (existing) {
        return existing;
      }
    }

    const user = await User.findById(customerId);
    if (!user) {
      throw new NotFoundError('Customer user account not found.');
    }

    let resolvedTable;
    let tableSession;

    if (input.orderType === 'DINE_IN') {
      if (input.publicTableToken) {
        resolvedTable = await Table.findOne({ publicToken: input.publicTableToken });
      } else if (input.tableId) {
        resolvedTable = await Table.findById(input.tableId);
      }

      if (!resolvedTable) {
        throw new BadRequestError('A valid active table must be associated with Dine-In orders.');
      }

      if (!resolvedTable.active || resolvedTable.status === 'INACTIVE') {
        throw new BadRequestError(`Table ${resolvedTable.tableNumber} is currently inactive and cannot accept orders.`);
      }

      tableSession = await TableSessionService.getOrCreateActiveSession(resolvedTable._id);

      // Update table status to OCCUPIED if it was AVAILABLE
      if (resolvedTable.status === 'AVAILABLE') {
        await TableStatusService.updateStatus(resolvedTable._id.toString(), 'OCCUPIED', {
          id: user._id.toString(),
          role: user.role,
        });
      }
    }

    const { items: snapshotItems, pricing } = await this.validateAndPriceCart(input.items, input.orderType);

    const orderNumber = this.generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      customerId: user._id,
      customerSnapshot: {
        name: user.name,
        email: user.email,
        phone: user.phone || '',
      },
      items: snapshotItems,
      orderType: input.orderType,
      tableId: resolvedTable ? resolvedTable._id : undefined,
      tableSessionId: tableSession ? tableSession._id : undefined,
      deliveryAddress: input.orderType === 'DELIVERY' ? input.deliveryAddress : undefined,
      notes: input.notes || '',
      pricing,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      idempotencyKey: input.idempotencyKey,
    });

    // Real-time Event Broadcast to Kitchen & Admin
    orderEventsService.emitOrderCreated({
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      orderType: order.orderType,
      tableNumber: resolvedTable?.tableNumber,
      status: order.status,
      itemsCount: order.items.length,
      totalAmount: order.pricing.total,
      createdAt: order.createdAt.toISOString(),
    });

    // Notification to Customer
    await NotificationService.createNotification({
      userId: user._id.toString(),
      type: 'ORDER_CONFIRMED',
      title: 'Order Placed Successfully',
      message: `Your order #${order.orderNumber} has been received!`,
      metadata: { orderId: order._id.toString() },
    });

    return order;
  }

  async getCustomerOrders(customerId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const filter = { customerId: new Types.ObjectId(customerId) };

    const totalItems = await Order.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      orders,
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

  async getOrderById(orderIdentifier: string, userId: string, userRole: string) {
    let order;
    if (Types.ObjectId.isValid(orderIdentifier)) {
      order = await Order.findById(orderIdentifier);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: orderIdentifier });
    }
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    // Security Ownership Check
    const isStaffOrAdmin = ['ADMIN', 'MANAGER', 'STAFF'].includes(userRole);
    if (!isStaffOrAdmin && order.customerId.toString() !== userId) {
      throw new ForbiddenError('You are not authorized to view this order.');
    }

    return order;
  }

  async cancelOrder(orderIdentifier: string, userId: string, userRole: string, reason?: string) {
    const order = await this.getOrderById(orderIdentifier, userId, userRole);

    const isStaffOrAdmin = ['ADMIN', 'MANAGER', 'STAFF'].includes(userRole);
    if (!isStaffOrAdmin) {
      if (!orderStatusService.canCustomerCancel(order.status)) {
        throw new BadRequestError(
          `Your order is currently '${order.status}' and can no longer be cancelled.`
        );
      }
    }

    orderStatusService.validateTransition(order.status, 'CANCELLED');

    order.status = 'CANCELLED';
    if (reason) {
      order.cancellationReason = reason;
    }
    await order.save();

    return order;
  }

  async getAdminOrders(options: IOrderQueryOptions) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 15));
    const skip = (page - 1) * limit;

    const filter: any = {};

    if (options.status) {
      filter.status = options.status;
    }

    if (options.orderType) {
      filter.orderType = options.orderType;
    }

    if (options.search && options.search.trim() !== '') {
      const searchRegex = new RegExp(options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: searchRegex },
        { 'customerSnapshot.name': searchRegex },
        { 'customerSnapshot.email': searchRegex },
      ];
    }

    const totalItems = await Order.countDocuments(filter);
    const totalPages = Math.ceil(totalItems / limit) || 1;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      orders,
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

  async updateOrderStatus(orderId: string, newStatus: OrderStatus) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    orderStatusService.validateTransition(order.status, newStatus);

    order.status = newStatus;
    await order.save();

    return order;
  }
}

export const orderService = new OrderService();
