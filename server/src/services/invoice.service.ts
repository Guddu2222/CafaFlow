import { Invoice, IInvoice } from '../models/Invoice.js';
import { Order, IOrder } from '../models/Order.js';
import { NotFoundError, ForbiddenError } from '../utils/errors.js';
import { Types } from 'mongoose';

export class InvoiceService {
  private generateInvoiceNumber(): string {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSeq = Math.floor(1000 + Math.random() * 9000);
    return `INV-CF-${dateStr}-${randomSeq}`;
  }

  async generateInvoice(orderId: string | Types.ObjectId) {
    const existing = await Invoice.findOne({ orderId });
    if (existing) {
      return existing;
    }

    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found for invoice generation.');
    }

    const invoiceNumber = this.generateInvoiceNumber();

    const invoice = await Invoice.create({
      invoiceNumber,
      orderId: order._id,
      customerId: order.customerId,
      subtotal: order.pricing.subtotal,
      tax: order.pricing.tax,
      total: order.pricing.total,
      currency: 'INR',
      status: 'PAID',
      issuedAt: new Date(),
    });

    return invoice;
  }

  async getInvoiceByOrderId(orderId: string, userId: string, userRole: string) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    const isStaffOrAdmin = ['ADMIN', 'MANAGER', 'STAFF'].includes(userRole);
    if (!isStaffOrAdmin && order.customerId.toString() !== userId) {
      throw new ForbiddenError('You are not authorized to view this invoice.');
    }

    let invoice: any = await Invoice.findOne({ orderId: order._id });
    if (!invoice && (order.paymentStatus === 'PAID' || order.status === 'CONFIRMED')) {
      invoice = await this.generateInvoice(order._id);
    }

    if (!invoice) {
      throw new NotFoundError('Invoice has not been generated for this unpaid order.');
    }

    return {
      invoice,
      order,
    };
  }

  renderInvoiceHtml(invoice: any, order: IOrder): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice #${invoice.invoiceNumber}</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #2D241E; padding: 40px; max-width: 800px; margin: 0 auto; background: #FFF; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #EAE5D9; padding-bottom: 20px; }
    .brand { font-size: 24px; font-weight: bold; color: #1E1713; }
    .title { font-size: 20px; font-weight: bold; color: #4A3B32; text-align: right; }
    .meta { display: flex; justify-content: space-between; margin: 30px 0; font-size: 13px; color: #5C4A3E; }
    .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    .table th { background: #F5F2EB; color: #2D241E; text-align: left; padding: 12px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
    .table td { padding: 12px; border-bottom: 1px solid #EAE5D9; font-size: 13px; }
    .totals { margin-top: 30px; margin-left: auto; width: 300px; font-size: 14px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; }
    .totals-row.grand { font-size: 18px; font-weight: bold; border-top: 2px solid #2D241E; padding-top: 10px; color: #1E1713; }
    .badge { display: inline-block; padding: 4px 12px; background: #D1E7DD; color: #0F5132; border-radius: 4px; font-size: 12px; font-weight: bold; }
    .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #8C7B70; border-top: 1px solid #EAE5D9; padding-top: 20px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">CaféFlow</div>
      <div style="font-size: 12px; color: #736154; margin-top: 4px;">Artisanal Café & Hospitality Platform</div>
    </div>
    <div class="title">
      INVOICE
      <div style="font-size: 12px; font-weight: normal; color: #736154;">#${invoice.invoiceNumber}</div>
    </div>
  </div>

  <div class="meta">
    <div>
      <strong>Billed To:</strong><br />
      ${order.customerSnapshot.name}<br />
      ${order.customerSnapshot.email}<br />
      ${order.customerSnapshot.phone ? order.customerSnapshot.phone + '<br />' : ''}
    </div>
    <div style="text-align: right;">
      <strong>Order Reference:</strong> #${order.orderNumber}<br />
      <strong>Date Issued:</strong> ${new Date(invoice.issuedAt).toLocaleDateString()}<br />
      <strong>Payment Status:</strong> <span class="badge">PAID</span>
    </div>
  </div>

  <table class="table">
    <thead>
      <tr>
        <th>Item Description</th>
        <th>Qty</th>
        <th>Unit Price</th>
        <th style="text-align: right;">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${order.items
        .map(
          (item) => `
        <tr>
          <td>
            <strong>${item.name}</strong>
            ${
              item.selectedCustomizations && item.selectedCustomizations.length > 0
                ? `<div style="font-size: 11px; color: #736154;">${item.selectedCustomizations
                    .map((c) => `${c.groupName}: ${c.optionName}`)
                    .join(', ')}</div>`
                : ''
            }
          </td>
          <td>${item.quantity}</td>
          <td>₹${item.unitPrice}</td>
          <td style="text-align: right;">₹${item.subtotal}</td>
        </tr>
      `
        )
        .join('')}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <span>Subtotal:</span>
      <span>₹${invoice.subtotal}</span>
    </div>
    <div class="totals-row">
      <span>GST (5%):</span>
      <span>₹${invoice.tax}</span>
    </div>
    ${
      order.pricing.deliveryFee > 0
        ? `<div class="totals-row"><span>Delivery Fee:</span><span>₹${order.pricing.deliveryFee}</span></div>`
        : ''
    }
    <div class="totals-row grand">
      <span>Total Paid:</span>
      <span>₹${invoice.total}</span>
    </div>
  </div>

  <div class="footer">
    Thank you for visiting CaféFlow! For any questions regarding this tax invoice, contact support@cafeflow.com
  </div>
</body>
</html>
    `;
  }
}

export const invoiceService = new InvoiceService();
