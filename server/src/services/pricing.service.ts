import { OrderType, IOrderPricing } from '../models/Order.js';

export interface PricingOptions {
  subtotal: number;
  orderType: OrderType;
  taxRate?: number; // e.g. 0.05 for 5% GST
  customDeliveryFee?: number;
  discount?: number;
}

export class PricingService {
  private readonly DEFAULT_TAX_RATE = 0.05; // 5% GST
  private readonly DEFAULT_DELIVERY_FEE = 40; // ₹40 for delivery

  calculatePricing(options: PricingOptions): IOrderPricing {
    const subtotal = Math.max(0, Math.round(options.subtotal * 100) / 100);
    const taxRate = options.taxRate !== undefined ? options.taxRate : this.DEFAULT_TAX_RATE;
    const tax = Math.round(subtotal * taxRate * 100) / 100;

    let deliveryFee = 0;
    if (options.orderType === 'DELIVERY') {
      deliveryFee = options.customDeliveryFee !== undefined ? options.customDeliveryFee : this.DEFAULT_DELIVERY_FEE;
    }

    const discount = Math.max(0, Math.round((options.discount || 0) * 100) / 100);
    const total = Math.max(0, Math.round((subtotal + tax + deliveryFee - discount) * 100) / 100);

    return {
      subtotal,
      tax,
      deliveryFee,
      discount,
      total,
    };
  }
}

export const pricingService = new PricingService();
