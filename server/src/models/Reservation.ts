import mongoose, { Schema, Document, Types } from 'mongoose';

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface IReservationCustomerSnapshot {
  name: string;
  email: string;
  phone?: string;
}

export interface IReservationDocument extends Document {
  reservationNumber: string;
  customerId: Types.ObjectId;
  tableId: Types.ObjectId;
  date: string;
  startTime: Date;
  endTime: Date;
  partySize: number;
  status: ReservationStatus;
  customerSnapshot: IReservationCustomerSnapshot;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reservationCustomerSnapshotSchema = new Schema<IReservationCustomerSnapshot>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const ReservationSchema = new Schema<IReservationDocument>(
  {
    reservationNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tableId: {
      type: Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      index: true,
    },
    startTime: {
      type: Date,
      required: true,
      index: true,
    },
    endTime: {
      type: Date,
      required: true,
      index: true,
    },
    partySize: {
      type: Number,
      required: true,
      min: [1, 'Party size must be at least 1'],
    },
    status: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'SEATED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
      default: 'PENDING',
      required: true,
      index: true,
    },
    customerSnapshot: {
      type: reservationCustomerSnapshotSchema,
      required: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

ReservationSchema.index({ date: 1, status: 1 });
ReservationSchema.index({ tableId: 1, startTime: 1, endTime: 1 });
ReservationSchema.index({ customerId: 1, createdAt: -1 });

export const Reservation = mongoose.model<IReservationDocument>('Reservation', ReservationSchema);
