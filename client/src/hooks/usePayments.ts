import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { paymentApi } from '../services/paymentApi';
import { VerifyPaymentDTO, PaymentQueryFilters } from '../types';

export const CUSTOMER_PAYMENTS_QUERY_KEY = ['customerPayments'];
export const ADMIN_PAYMENTS_QUERY_KEY = ['adminPayments'];

export const useCustomerPayments = (page = 1, limit = 10) => {
  return useQuery({
    queryKey: [...CUSTOMER_PAYMENTS_QUERY_KEY, page, limit],
    queryFn: async () => {
      const response = await paymentApi.getCustomerPayments(page, limit);
      return response.data || {
        payments: [],
        pagination: {
          page: 1,
          limit: 10,
          totalItems: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };
    },
    placeholderData: keepPreviousData,
  });
};

export const useInvoice = (orderId: string) => {
  return useQuery({
    queryKey: ['invoice', orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const response = await paymentApi.getInvoiceByOrderId(orderId);
      return response.data || null;
    },
    enabled: Boolean(orderId),
  });
};

export const useAdminPayments = (filters: PaymentQueryFilters = {}) => {
  return useQuery({
    queryKey: [...ADMIN_PAYMENTS_QUERY_KEY, filters],
    queryFn: async () => {
      const response = await paymentApi.getAdminPayments(filters);
      return response.data || {
        payments: [],
        pagination: {
          page: 1,
          limit: 15,
          totalItems: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      };
    },
    placeholderData: keepPreviousData,
  });
};

export const useCreatePaymentOrder = () => {
  return useMutation({
    mutationFn: (orderId: string) => paymentApi.createPaymentOrder(orderId),
  });
};

export const useVerifyPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: VerifyPaymentDTO) => paymentApi.verifyPayment(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['order', variables.orderId] });
      queryClient.invalidateQueries({ queryKey: ['invoice', variables.orderId] });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PAYMENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_PAYMENTS_QUERY_KEY });
    },
  });
};

export const useRetryPayment = () => {
  return useMutation({
    mutationFn: (orderId: string) => paymentApi.retryPayment(orderId),
  });
};

export const useRefundPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ paymentId, amount, reason }: { paymentId: string; amount?: number; reason?: string }) =>
      paymentApi.refundPayment(paymentId, amount, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CUSTOMER_PAYMENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_PAYMENTS_QUERY_KEY });
    },
  });
};
