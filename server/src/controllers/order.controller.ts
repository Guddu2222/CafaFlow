import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import { orderService } from '../services/order.service.js';
import {
  validateCartSchema,
  createOrderSchema,
  updateOrderStatusSchema,
  cancelOrderSchema,
  orderQuerySchema,
} from '../validations/orderValidation.js';

export const validateCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { items } = validateCartSchema.parse(req.body);
    const orderType = req.body.orderType || 'TAKEAWAY';
    const validated = await orderService.validateAndPriceCart(items, orderType);

    res.status(200).json({
      success: true,
      message: 'Cart validated successfully',
      data: validated,
    });
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const validated = createOrderSchema.parse(req.body);
    const order = await orderService.createOrder(req.user.id, validated);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;

    const result = await orderService.getCustomerOrders(req.user.id, page, limit);

    res.status(200).json({
      success: true,
      message: 'Customer orders retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const order = await orderService.getOrderById(req.params.id, req.user.id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Order retrieved successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { reason } = cancelOrderSchema.parse(req.body);
    const order = await orderService.cancelOrder(req.params.id, req.user.id, req.user.role, reason);

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const query = orderQuerySchema.parse(req.query);
    const result = await orderService.getAdminOrders(query);

    res.status(200).json({
      success: true,
      message: 'Admin orders retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = updateOrderStatusSchema.parse(req.body);
    const order = await orderService.updateOrderStatus(req.params.id, status);

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
