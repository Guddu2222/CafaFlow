import { OrderStatus, OrderType } from '../models/Order.js';
import { TableStatus } from '../models/Table.js';
import { ReservationStatus } from '../models/Reservation.js';
import { NotificationType } from '../models/Notification.js';

export interface OrderCreatedPayload {
  orderId: string;
  orderNumber: string;
  orderType: OrderType;
  tableNumber?: string;
  status: OrderStatus;
  itemsCount: number;
  totalAmount: number;
  createdAt: string;
}

export interface OrderStatusChangedPayload {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  updatedAt: string;
}

export interface TableStatusChangedPayload {
  tableId: string;
  tableNumber: string;
  oldStatus: TableStatus;
  newStatus: TableStatus;
}

export interface ReservationUpdatedPayload {
  reservationId: string;
  reservationNumber: string;
  tableId: string;
  tableNumber?: string;
  status: ReservationStatus;
  date: string;
  startTime: string;
}

export interface NotificationEmittedPayload {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
}

export interface ServerToClientEvents {
  'order.created': (payload: OrderCreatedPayload) => void;
  'order.preparing': (payload: OrderStatusChangedPayload) => void;
  'order.ready': (payload: OrderStatusChangedPayload) => void;
  'order.completed': (payload: OrderStatusChangedPayload) => void;
  'order.cancelled': (payload: OrderStatusChangedPayload) => void;
  'table.updated': (payload: TableStatusChangedPayload) => void;
  'reservation.created': (payload: ReservationUpdatedPayload) => void;
  'reservation.updated': (payload: ReservationUpdatedPayload) => void;
  'notification.new': (payload: NotificationEmittedPayload) => void;
}

export interface ClientToServerEvents {
  'join:room': (room: string) => void;
  'leave:room': (room: string) => void;
}
