import mongoose, { Schema, Document } from 'mongoose';

export type TableLocation = 'INDOOR' | 'OUTDOOR' | 'UPSTAIRS' | 'BAR';
export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING' | 'INACTIVE';

export interface ITableDocument extends Document {
  tableNumber: string;
  capacity: number;
  location: TableLocation;
  status: TableStatus;
  publicToken: string;
  qrCode?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TableSchema = new Schema<ITableDocument>(
  {
    tableNumber: {
      type: String,
      required: [true, 'Table number is required'],
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Table capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    location: {
      type: String,
      enum: ['INDOOR', 'OUTDOOR', 'UPSTAIRS', 'BAR'],
      default: 'INDOOR',
      required: true,
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'INACTIVE'],
      default: 'AVAILABLE',
      required: true,
      index: true,
    },
    publicToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    qrCode: {
      type: String,
      default: '',
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

TableSchema.index({ status: 1, active: 1 });
TableSchema.index({ location: 1 });

export const Table = mongoose.model<ITableDocument>('Table', TableSchema);
