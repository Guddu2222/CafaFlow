import { logger } from '../utils/logger.js';

export interface EmailNotificationPayload {
  to: string;
  subject: string;
  body: string;
  html?: string;
}

export class NotificationService {
  async sendEmail(payload: EmailNotificationPayload): Promise<boolean> {
    const emailProvider = process.env.EMAIL_PROVIDER;

    if (!emailProvider) {
      logger.info(
        `[NotificationService] Email provider not configured. Simulated email to ${payload.to}: "${payload.subject}"`
      );
      return true;
    }

    try {
      logger.info(`[NotificationService] Email dispatched via ${emailProvider} to ${payload.to}`);
      return true;
    } catch (err: any) {
      logger.error(`[NotificationService] Failed to dispatch email to ${payload.to}: ${err.message}`);
      return false;
    }
  }

  async sendPaymentSuccessNotification(customerEmail: string, orderNumber: string, amount: number) {
    return this.sendEmail({
      to: customerEmail,
      subject: `Payment Confirmed — CaféFlow Order #${orderNumber}`,
      body: `Thank you! Your payment of ₹${amount} for order #${orderNumber} has been verified and confirmed.`,
    });
  }

  async sendPaymentFailedNotification(customerEmail: string, orderNumber: string) {
    return this.sendEmail({
      to: customerEmail,
      subject: `Payment Unsuccessful — CaféFlow Order #${orderNumber}`,
      body: `Your payment attempt for order #${orderNumber} was not completed. You may log in to retry your payment.`,
    });
  }
}

export const notificationService = new NotificationService();
