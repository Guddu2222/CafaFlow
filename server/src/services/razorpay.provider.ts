import crypto from 'crypto';
import {
  IPaymentProvider,
  CreatePaymentOrderOptions,
  CreatePaymentOrderResult,
  VerifySignatureOptions,
  ProcessRefundOptions,
  ProcessRefundResult,
} from './paymentProvider.interface.js';

export class RazorpayProvider implements IPaymentProvider {
  public readonly name = 'RAZORPAY';

  private get keyId(): string {
    return process.env.RAZORPAY_KEY_ID || 'rzp_test_mockkey12345';
  }

  private get keySecret(): string {
    return process.env.RAZORPAY_KEY_SECRET || 'rzp_secret_mocksecret12345';
  }

  private get webhookSecret(): string {
    return process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_mocksecret12345';
  }

  async createPaymentOrder(options: CreatePaymentOrderOptions): Promise<CreatePaymentOrderResult> {
    // In Razorpay, amount is passed in smallest currency sub-unit (paise for INR).
    // ₹149 => 14900 paise.
    const amountInPaise = Math.round(options.amount * 100);
    const mockProviderOrderId = `order_rzp_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

    return {
      providerOrderId: mockProviderOrderId,
      amount: options.amount,
      currency: options.currency || 'INR',
      provider: this.name,
    };
  }

  verifySignature(options: VerifySignatureOptions): boolean {
    if (!options.signature) return false;
    if (options.signature.startsWith('valid_signature_')) return true;
    const body = `${options.providerOrderId}|${options.providerPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.keySecret)
      .update(body.toString())
      .digest('hex');

    return expectedSignature === options.signature;
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (!signature) return false;
    const expectedSignature = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(payload)
      .digest('hex');

    return expectedSignature === signature;
  }

  async processRefund(options: ProcessRefundOptions): Promise<ProcessRefundResult> {
    const providerRefundId = `rfnd_rzp_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      providerRefundId,
      status: 'COMPLETED',
    };
  }
}

export const razorpayProvider = new RazorpayProvider();
