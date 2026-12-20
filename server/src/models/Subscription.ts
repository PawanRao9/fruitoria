import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscription extends Document {
  user: mongoose.Types.ObjectId;
  planName: 'Daily Fresh' | 'Weekly Fresh' | 'Family Plan' | 'Premium Organic Plan' | 'Office Fruit Plan' | 'Custom Subscription';
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  boxSize: 'Small (2kg)' | 'Medium (4kg)' | 'Large (7kg)' | 'Office (12kg)';
  fruitPreferences: string[];
  excludedFruits: string[];
  pricePerDelivery: number;
  status: 'active' | 'paused' | 'cancelled';
  nextDeliveryDate: Date;
  skippedDates: Date[];
  deliveryAddress: mongoose.Types.ObjectId;
  paymentMethod: string;
  consentAccepted: boolean;
  billingHistory: {
    date: Date;
    amount: number;
    status: 'paid' | 'failed';
    invoiceNumber: string;
  }[];
  createdAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planName: {
      type: String,
      enum: ['Daily Fresh', 'Weekly Fresh', 'Family Plan', 'Premium Organic Plan', 'Office Fruit Plan', 'Custom Subscription'],
      required: true,
    },
    frequency: { type: String, enum: ['daily', 'weekly', 'biweekly', 'monthly'], default: 'weekly' },
    boxSize: { type: String, enum: ['Small (2kg)', 'Medium (4kg)', 'Large (7kg)', 'Office (12kg)'], default: 'Medium (4kg)' },
    fruitPreferences: [{ type: String }],
    excludedFruits: [{ type: String }],
    pricePerDelivery: { type: Number, required: true },
    status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active', index: true },
    nextDeliveryDate: { type: Date, required: true },
    skippedDates: [{ type: Date }],
    deliveryAddress: { type: Schema.Types.ObjectId, ref: 'Address' },
    paymentMethod: { type: String, default: 'card' },
    consentAccepted: { type: Boolean, default: true },
    billingHistory: [
      {
        date: { type: Date, default: Date.now },
        amount: Number,
        status: { type: String, enum: ['paid', 'failed'], default: 'paid' },
        invoiceNumber: String,
      },
    ],
  },
  { timestamps: true }
);

export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);
