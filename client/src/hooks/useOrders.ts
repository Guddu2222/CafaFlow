import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { orderApi } from '../services/orderApi';
import { clearCart } from '../store/cartSlice';
import { CreateOrderDTO, OrderQueryFilters, OrderStatus } from '../types';

export const CUSTOMER_ORDERS_QUERY_KEY = ['customerOrders'];
export const ADMIN_ORDERS_QUERY_KEY = ['adminOrders'];

export const useCustomerOrders = (page = 1, limit = 10) => {
  return useQuery({
    queryKey: [...CUSTOMER_ORDERS_QUERY_KEY, page, limit],
    queryFn: async () => {
      const response = await orderApi.getCustomerOrders(page, limit);
      return response.data || {
        orders: [],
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

export const useOrderDetails = (idOrNumber: string) => {
  return useQuery({
    queryKey: ['order', idOrNumber],
    queryFn: async () => {
      if (!idOrNumber) return null;
      const response = await orderApi.getOrderById(idOrNumber);
      return response.data || null;
    },
    enabled: Boolean(idOrNumber),
    refetchInterval: (query) => {
      // Poll every 10 seconds if order is active (PENDING, CONFIRMED, PREPARING, READY)
      const data = query.state.data;
      if (data && ['PENDING', 'CONFIRMED', 'PREPARING', 'READY'].includes(data.status)) {
        return 10000;
      }
      return false;
    },
  });
};

export const useAdminOrders = (filters: OrderQueryFilters = {}) => {
  return useQuery({
    queryKey: [...ADMIN_ORDERS_QUERY_KEY, filters],
    queryFn: async () => {
      const response = await orderApi.getAdminOrders(filters);
      return response.data || {
        orders: [],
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
    refetchInterval: 15000, // Refresh live admin orders list every 15s
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  return useMutation({
    mutationFn: (data: CreateOrderDTO) => orderApi.createOrder(data),
    onSuccess: () => {
      dispatch(clearCart());
      queryClient.invalidateQueries({ queryKey: CUSTOMER_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => orderApi.cancelOrder(id, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['order', variables.id] });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      orderApi.updateOrderStatus(id, status),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['order', variables.id] });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
};
