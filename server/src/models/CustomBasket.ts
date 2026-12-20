import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomBasket extends Document {
  user?: mongoose.Types.ObjectId;
  name: string;
  shareToken: string;
  basketSize: 'Small' | 'Medium' | 'Grand';
  packaging: string;
  giftWrap: boolean;
  greetingCard?: string;
  fruits: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    quantity: number;
    unitPrice: number;
  }[];
  totalPrice: number;
  isPredefined: boolean;
  createdAt: Date;
}

const customBasketSchema = new Schema<ICustomBasket>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: true },
    shareToken: {
      type: String,
      unique: true,
      default: () => Math.random().toString(36).substring(2, 10).toUpperCase(),
    },
    basketSize: { type: String, enum: ['Small', 'Medium', 'Grand'], default: 'Medium' },
    packaging: { type: String, default: 'Woven Bamboo Hamper' },
    giftWrap: { type: Boolean, default: false },
    greetingCard: { type: String, default: '' },
    fruits: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        image: String,
        quantity: { type: Number, default: 1 },
        unitPrice: Number,
      },
    ],
    totalPrice: { type: Number, required: true },
    isPredefined: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CustomBasket = mongoose.model<ICustomBasket>('CustomBasket', customBasketSchema);
