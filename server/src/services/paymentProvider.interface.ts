export interface CreatePaymentOrderOptions {
  amount: number;
  currency: string;
  receiptId: string;
  notes?: Record<string, string>;
}

export interface CreatePaymentOrderResult {
  providerOrderId: string;
  amount: number;
  currency: string;
  provider: string;
}

export interface VerifySignatureOptions {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface ProcessRefundOptions {
  providerPaymentId: string;
  amount: number;
  currency?: string;
  reason?: string;
}

export interface ProcessRefundResult {
  providerRefundId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

export interface IPaymentProvider {
  name: string;

  createPaymentOrder(options: CreatePaymentOrderOptions): Promise<CreatePaymentOrderResult>;

  verifySignature(options: VerifySignatureOptions): boolean;

  verifyWebhookSignature(payload: string, signature: string): boolean;

  processRefund(options: ProcessRefundOptions): Promise<ProcessRefundResult>;
}
