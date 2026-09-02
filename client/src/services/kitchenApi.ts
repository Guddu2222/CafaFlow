import { apiClient } from './apiClient';
import { OrderStatus } from '../types/order';

export interface IKitchenOrder {
  _id: string;
  orderNumber: string;
  orderType: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
  tableId?: {
    _id: string;
    tableNumber: string;
    capacity: number;
    location: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    selectedCustomizations: Array<{
      groupName: string;
      optionName: string;
      priceModifier: number;
    }>;
  }>;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
}

export const kitchenApi = {
  getKitchenOrders: () =>
    apiClient.get<{ orders: IKitchenOrder[] }>('/kitchen/orders'),

  updateOrderStatus: (id: string, status: OrderStatus) =>
    apiClient.patch<{ order: IKitchenOrder }>(`/kitchen/orders/${id}/status`, { status }),
};
