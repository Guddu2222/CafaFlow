import mongoose, { Schema, Document, Types } from 'mongoose';

export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface ISelectedCustomization {
  groupName: string;
  optionName: string;
  priceModifier: number;
}

export interface IOrderItemSnapshot {
  menuItemId: Types.ObjectId;
  name: string;
  image?: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  selectedCustomizations: ISelectedCustomization[];
}

export interface IDeliveryAddress {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  deliveryInstructions?: string;
}

export interface ICustomerSnapshot {
  name: string;
  email: string;
  phone?: string;
}

export interface IOrderPricing {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
}

export interface IOrder extends Document {
  orderNumber: string;
  customerId: Types.ObjectId;
  customerSnapshot: ICustomerSnapshot;
  items: IOrderItemSnapshot[];
  orderType: OrderType;
  tableId?: Types.ObjectId;
  tableSessionId?: Types.ObjectId;
  deliveryAddress?: IDeliveryAddress;
  notes?: string;
  pricing: IOrderPricing;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  cancellationReason?: string;
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const selectedCustomizationSchema = new Schema<ISelectedCustomization>(
  {
    groupName: { type: String, required: true, trim: true },
    optionName: { type: String, required: true, trim: true },
    priceModifier: { type: Number, required: true, default: 0 },
  },
  { _id: false }
);

const orderItemSnapshotSchema = new Schema<IOrderItemSnapshot>(
  {
    menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    basePrice: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    subtotal: { type: Number, required: true, min: 0 },
    selectedCustomizations: [selectedCustomizationSchema],
  },
  { _id: false }
);

const deliveryAddressSchema = new Schema<IDeliveryAddress>(
  {
    fullName: { type: String, trim: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    postalCode: { type: String, trim: true },
    deliveryInstructions: { type: String, trim: true },
  },
  { _id: false }
);

const customerSnapshotSchema = new Schema<ICustomerSnapshot>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const orderPricingSchema = new Schema<IOrderPricing>(
  {
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0, default: 0 },
    discount: { type: Number, required: true, min: 0, default: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    customerSnapshot: {
      type: customerSnapshotSchema,
      required: true,
    },
    items: {
      type: [orderItemSnapshotSchema],
      required: true,
      validate: [(val: any[]) => val.length > 0, 'Order must contain at least one item'],
    },
    orderType: {
      type: String,
      enum: ['DINE_IN', 'TAKEAWAY', 'DELIVERY'],
      required: true,
      default: 'TAKEAWAY',
    },
    tableId: {
      type: Schema.Types.ObjectId,
      ref: 'Table',
      index: true,
    },
    tableSessionId: {
      type: Schema.Types.ObjectId,
      ref: 'TableSession',
      index: true,
    },
    deliveryAddress: {
      type: deliveryAddressSchema,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    pricing: {
      type: orderPricingSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED'],
      default: 'PENDING',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    idempotencyKey: {
      type: String,
      index: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ status: 1, tableId: 1, tableSessionId: 1, createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
