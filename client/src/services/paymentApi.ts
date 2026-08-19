import { apiClient } from './apiClient';
import {
  ApiResponse,
  Payment,
  CreatePaymentOrderResult,
  VerifyPaymentDTO,
  Invoice,
  Order,
  PaymentQueryFilters,
  PaginatedPayments,
  Refund,
} from '../types';

export const paymentApi = {
  createPaymentOrder: (orderId: string): Promise<ApiResponse<CreatePaymentOrderResult>> => {
    return apiClient.post<CreatePaymentOrderResult>('/payments/create', { orderId });
  },

  verifyPayment: (data: VerifyPaymentDTO): Promise<ApiResponse<Payment>> => {
    return apiClient.post<Payment>('/payments/verify', data);
  },

  retryPayment: (orderId: string): Promise<ApiResponse<CreatePaymentOrderResult>> => {
    return apiClient.post<CreatePaymentOrderResult>('/payments/retry', { orderId });
  },

  getCustomerPayments: (page = 1, limit = 10): Promise<ApiResponse<PaginatedPayments>> => {
    return apiClient.get<PaginatedPayments>(`/payments?page=${page}&limit=${limit}`);
  },

  getPaymentById: (id: string): Promise<ApiResponse<Payment>> => {
    return apiClient.get<Payment>(`/payments/${id}`);
  },

  getInvoiceByOrderId: (orderId: string): Promise<ApiResponse<{ invoice: Invoice; order: Order }>> => {
    return apiClient.get<{ invoice: Invoice; order: Order }>(`/payments/orders/${orderId}/invoice`);
  },

  getAdminPayments: (filters: PaymentQueryFilters = {}): Promise<ApiResponse<PaginatedPayments>> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);

    const queryString = params.toString();
    const endpoint = queryString ? `/payments/admin?${queryString}` : '/payments/admin';
    return apiClient.get<PaginatedPayments>(endpoint);
  },

  refundPayment: (paymentId: string, amount?: number, reason?: string): Promise<ApiResponse<{ payment: Payment; refund: Refund }>> => {
    return apiClient.post<{ payment: Payment; refund: Refund }>(`/payments/${paymentId}/refund`, {
      amount,
      reason,
    });
  },
};
