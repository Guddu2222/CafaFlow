import { apiClient } from './apiClient';
import {
  ApiResponse,
  Order,
  CreateOrderDTO,
  ValidateCartResponse,
  OrderQueryFilters,
  PaginatedOrders,
  CartItem,
  OrderStatus,
} from '../types';

export const orderApi = {
  validateCart: (items: CartItem[], orderType: string): Promise<ApiResponse<ValidateCartResponse>> => {
    const payloadItems = items.map((item) => ({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
      selectedCustomizations: item.selectedCustomizations.map((c) => ({
        groupName: c.groupName,
        optionName: c.optionName,
      })),
    }));

    return apiClient.post<ValidateCartResponse>('/orders/validate-cart', {
      items: payloadItems,
      orderType,
    });
  },

  createOrder: (data: CreateOrderDTO): Promise<ApiResponse<Order>> => {
    return apiClient.post<Order>('/orders', data);
  },

  getCustomerOrders: (page = 1, limit = 10): Promise<ApiResponse<PaginatedOrders>> => {
    return apiClient.get<PaginatedOrders>(`/orders?page=${page}&limit=${limit}`);
  },

  getOrderById: (idOrNumber: string): Promise<ApiResponse<Order>> => {
    return apiClient.get<Order>(`/orders/${idOrNumber}`);
  },

  cancelOrder: (id: string, reason?: string): Promise<ApiResponse<Order>> => {
    return apiClient.patch<Order>(`/orders/${id}/cancel`, { reason });
  },

  getAdminOrders: (filters: OrderQueryFilters = {}): Promise<ApiResponse<PaginatedOrders>> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.orderType) params.append('orderType', filters.orderType);

    const queryString = params.toString();
    const endpoint = queryString ? `/orders/admin?${queryString}` : '/orders/admin';
    return apiClient.get<PaginatedOrders>(endpoint);
  },

  updateOrderStatus: (id: string, status: OrderStatus): Promise<ApiResponse<Order>> => {
    return apiClient.patch<Order>(`/orders/${id}/status`, { status });
  },
};
