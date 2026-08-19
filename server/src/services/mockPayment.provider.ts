import {
  IPaymentProvider,
  CreatePaymentOrderOptions,
  CreatePaymentOrderResult,
  VerifySignatureOptions,
  ProcessRefundOptions,
  ProcessRefundResult,
} from './paymentProvider.interface.js';

export class MockPaymentProvider implements IPaymentProvider {
  public readonly name = 'MOCK';

  async createPaymentOrder(options: CreatePaymentOrderOptions): Promise<CreatePaymentOrderResult> {
    const mockOrderId = `order_mock_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      providerOrderId: mockOrderId,
      amount: options.amount,
      currency: options.currency || 'INR',
      provider: this.name,
    };
  }

  verifySignature(options: VerifySignatureOptions): boolean {
    if (options.signature === 'invalid_signature') {
      return false;
    }
    return Boolean(options.signature);
  }

  verifyWebhookSignature(_payload: string, signature: string): boolean {
    if (signature === 'invalid_webhook_signature') {
      return false;
    }
    return Boolean(signature);
  }

  async processRefund(options: ProcessRefundOptions): Promise<ProcessRefundResult> {
    return {
      providerRefundId: `rfnd_mock_${Date.now()}`,
      status: 'COMPLETED',
    };
  }
}

export const mockPaymentProvider = new MockPaymentProvider();
