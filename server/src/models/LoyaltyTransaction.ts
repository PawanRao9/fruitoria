import mongoose, { Schema, Document } from 'mongoose';

export interface ILoyaltyTransaction extends Document {
  user: mongoose.Types.ObjectId;
  points: number;
  type: 'earn' | 'redeem' | 'bonus' | 'referral' | 'birthday';
  description: string;
  orderId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const loyaltyTransactionSchema = new Schema<ILoyaltyTransaction>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    points: { type: Number, required: true },
    type: { type: String, enum: ['earn', 'redeem', 'bonus', 'referral', 'birthday'], required: true },
    description: { type: String, required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
  },
  { timestamps: true }
);

export const LoyaltyTransaction = mongoose.model<ILoyaltyTransaction>('LoyaltyTransaction', loyaltyTransactionSchema);
