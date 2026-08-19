import { PaymentStatus } from './order';
export type { PaymentStatus };

export type PaymentProviderType = 'RAZORPAY' | 'STRIPE' | 'MOCK';
export type PaymentMethod = 'CARD' | 'UPI' | 'NET_BANKING' | 'WALLET' | 'UNKNOWN';

export interface Payment {
  _id: string;
  orderId: string | any;
  customerId: string | any;
  provider: PaymentProviderType;
  providerOrderId: string;
  providerPaymentId?: string;
  providerSignature?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  failureReason?: string;
  metadata?: Record<string, any>;
  paidAt?: string;
  refundedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentOrderResult {
  paymentId: string;
  orderId: string;
  orderNumber: string;
  provider: string;
  providerOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  customerSnapshot: {
    name: string;
    email: string;
    phone?: string;
  };
}

export interface VerifyPaymentDTO {
  orderId: string;
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface Refund {
  _id: string;
  paymentId: string;
  orderId: string;
  providerRefundId?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  reason?: string;
  createdAt: string;
}

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  orderId: string;
  customerId: string;
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  status: 'ISSUED' | 'PAID' | 'VOID';
  issuedAt: string;
  createdAt: string;
}

export interface PaymentQueryFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: PaymentStatus;
}

export interface PaginatedPayments {
  payments: Payment[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
