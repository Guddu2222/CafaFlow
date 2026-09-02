import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITableSessionDocument extends Document {
  sessionId: string;
  tableId: Types.ObjectId;
  startedAt: Date;
  endedAt?: Date;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TableSessionSchema = new Schema<ITableSessionDocument>(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    tableId: {
      type: Schema.Types.ObjectId,
      ref: 'Table',
      required: true,
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    endedAt: {
      type: Date,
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

TableSessionSchema.index({ tableId: 1, active: 1 });

export const TableSession = mongoose.model<ITableSessionDocument>('TableSession', TableSessionSchema);
