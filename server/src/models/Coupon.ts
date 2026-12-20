import mongoose, { Schema, Document } from 'mongoose';

export interface ICoupon extends Document {
  name: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed' | 'free_delivery' | 'bogo';
  discountAmount: number;
  minOrderValue: number;
  maxDiscount?: number;
  startDate: Date;
  expirationDate: Date;
  usageLimit: number;
  usedCount: number;
  isFirstOrderOnly: boolean;
  eligibleCategories: string[];
  isActive: boolean;
}

const couponSchema = new Schema<ICoupon>(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String, default: '' },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed', 'free_delivery', 'bogo'],
      required: true,
    },
    discountAmount: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, default: 0 },
    maxDiscount: { type: Number },
    startDate: { type: Date, default: Date.now },
    expirationDate: { type: Date, required: true },
    usageLimit: { type: Number, default: 1000 },
    usedCount: { type: Number, default: 0 },
    isFirstOrderOnly: { type: Boolean, default: false },
    eligibleCategories: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Coupon = mongoose.model<ICoupon>('Coupon', couponSchema);
