import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import { paymentService } from '../services/payment.service.js';
import { invoiceService } from '../services/invoice.service.js';
import {
  createPaymentOrderSchema,
  verifyPaymentSchema,
  retryPaymentSchema,
  refundPaymentSchema,
  paymentQuerySchema,
} from '../validations/paymentValidation.js';

export const createPaymentOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { orderId } = createPaymentOrderSchema.parse(req.body);
    const result = await paymentService.createPaymentOrder(orderId, req.user.id);

    res.status(201).json({
      success: true,
      message: 'Payment order created successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const validated = verifyPaymentSchema.parse(req.body);
    const payment = await paymentService.verifyPayment(validated, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

export const retryPayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { orderId } = retryPaymentSchema.parse(req.body);
    const result = await paymentService.retryPayment(orderId, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Payment retry initiated',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const handleWebhook = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const rawPayload = JSON.stringify(req.body);
    const signature = (req.headers['x-razorpay-signature'] as string) || '';

    const result = await paymentService.handleWebhook(rawPayload, signature);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

export const getCustomerPayments = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;

    const result = await paymentService.getCustomerPayments(req.user.id, page, limit);

    res.status(200).json({
      success: true,
      message: 'Customer payments retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPaymentById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const payment = await paymentService.getPaymentById(req.params.id, req.user.id, req.user.role);

    res.status(200).json({
      success: true,
      message: 'Payment retrieved successfully',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

export const getInvoiceByOrderId = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const format = (req.query.format as string) || 'json';
    const data = await invoiceService.getInvoiceByOrderId(req.params.orderId, req.user.id, req.user.role);

    if (format === 'html') {
      const html = invoiceService.renderInvoiceHtml(data.invoice, data.order);
      res.setHeader('Content-Type', 'text/html');
      return res.send(html);
    }

    res.status(200).json({
      success: true,
      message: 'Invoice retrieved successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminPayments = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const query = paymentQuerySchema.parse(req.query);
    const result = await paymentService.getAdminPayments(query);

    res.status(200).json({
      success: true,
      message: 'Admin payments retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const refundPayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const validated = refundPaymentSchema.parse({
      paymentId: req.params.id,
      ...req.body,
    });

    const result = await paymentService.refundPayment(validated, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Refund initiated successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
