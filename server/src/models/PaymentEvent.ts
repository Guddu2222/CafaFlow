import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPaymentEvent extends Document {
  paymentId?: Types.ObjectId;
  provider: string;
  eventId: string;
  eventType: string;
  payloadHash?: string;
  processed: boolean;
  processedAt?: Date;
  createdAt: Date;
}

const paymentEventSchema = new Schema<IPaymentEvent>(
  {
    paymentId: {
      type: Schema.Types.ObjectId,
      ref: 'Payment',
    },
    provider: {
      type: String,
      required: true,
      default: 'RAZORPAY',
    },
    eventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
    },
    payloadHash: {
      type: String,
    },
    processed: {
      type: Boolean,
      default: false,
    },
    processedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const PaymentEvent = mongoose.model<IPaymentEvent>('PaymentEvent', paymentEventSchema);
