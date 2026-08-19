export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'REFUND_PENDING' | 'REFUNDED';

export interface SelectedCustomization {
  groupName: string;
  optionName: string;
  priceModifier: number;
}

export interface CartItem {
  cartItemId: string; // Unique hash combining menuItemId + sorted selectedCustomizations
  menuItemId: string;
  name: string;
  image?: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  selectedCustomizations: SelectedCustomization[];
}

export interface DeliveryAddress {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  deliveryInstructions?: string;
}

export interface CustomerSnapshot {
  name: string;
  email: string;
  phone?: string;
}

export interface OrderPricing {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
}

export interface OrderItemSnapshot {
  menuItemId: string;
  name: string;
  image?: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  selectedCustomizations: SelectedCustomization[];
}

export interface Order {
  _id: string;
  orderNumber: string;
  customerId: string;
  customerSnapshot: CustomerSnapshot;
  items: OrderItemSnapshot[];
  orderType: OrderType;
  deliveryAddress?: DeliveryAddress;
  notes?: string;
  pricing: OrderPricing;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderDTO {
  items: Array<{
    menuItemId: string;
    quantity: number;
    selectedCustomizations?: Array<{
      groupName: string;
      optionName: string;
    }>;
  }>;
  orderType: OrderType;
  deliveryAddress?: DeliveryAddress;
  notes?: string;
  idempotencyKey?: string;
}

export interface ValidateCartResponse {
  items: OrderItemSnapshot[];
  pricing: OrderPricing;
}

export interface OrderQueryFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: OrderStatus;
  orderType?: OrderType;
}

export interface PaginatedOrders {
  orders: Order[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
