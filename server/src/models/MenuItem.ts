import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICustomizationOption {
  name: string;
  priceModifier: number;
}

export interface ICustomizationGroup {
  name: string;
  required: boolean;
  options: ICustomizationOption[];
}

export interface IMenuItem extends Document {
  name: string;
  slug: string;
  description: string;
  categoryId: Types.ObjectId;
  price: number;
  image?: string;
  images: string[];
  isVeg: boolean;
  isAvailable: boolean;
  preparationTime: number;
  tags: string[];
  ingredients: string[];
  allergens: string[];
  calories?: number;
  customizationGroups: ICustomizationGroup[];
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateMenuItemInput {
  name: string;
  slug?: string;
  description: string;
  categoryId: string | Types.ObjectId;
  price: number;
  image?: string;
  images?: string[];
  isVeg?: boolean;
  isAvailable?: boolean;
  preparationTime?: number;
  tags?: string[];
  ingredients?: string[];
  allergens?: string[];
  calories?: number;
  customizationGroups?: ICustomizationGroup[];
  displayOrder?: number;
}

export type IUpdateMenuItemInput = Partial<ICreateMenuItemInput>;

const customizationOptionSchema = new Schema<ICustomizationOption>(
  {
    name: { type: String, required: true, trim: true },
    priceModifier: { type: Number, required: true, default: 0 },
  },
  { _id: false }
);

const customizationGroupSchema = new Schema<ICustomizationGroup>(
  {
    name: { type: String, required: true, trim: true },
    required: { type: Boolean, default: false },
    options: [customizationOptionSchema],
  },
  { _id: false }
);

const menuItemSchema = new Schema<IMenuItem>(
  {
    name: {
      type: String,
      required: [true, 'Menu item name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Menu item slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      default: '',
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category ID is required'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    isVeg: {
      type: Boolean,
      default: true,
      index: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    preparationTime: {
      type: Number,
      default: 15,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    ingredients: {
      type: [String],
      default: [],
    },
    allergens: {
      type: [String],
      default: [],
    },
    calories: {
      type: Number,
    },
    customizationGroups: {
      type: [customizationGroupSchema],
      default: [],
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

menuItemSchema.index({ name: 'text', description: 'text', tags: 'text', ingredients: 'text' });

export const MenuItem = mongoose.model<IMenuItem>('MenuItem', menuItemSchema);
