import mongoose, { Schema, Document } from 'mongoose';

export interface ICartItem {
  product: mongoose.Types.ObjectId;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  customBasket?: {
    name: string;
    basketSize: string;
    packaging: string;
    giftWrap: boolean;
    greetingCard?: string;
    fruits: { productId: string; name: string; quantity: number; price: number }[];
  };
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
  savedForLater: ICartItem[];
  couponCode?: string;
  updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantLabel: { type: String, required: true, default: '500g' },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  customBasket: {
    name: String,
    basketSize: String,
    packaging: String,
    giftWrap: Boolean,
    greetingCard: String,
    fruits: [
      {
        productId: String,
        name: String,
        quantity: Number,
        price: Number,
      },
    ],
  },
});

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    items: [cartItemSchema],
    savedForLater: [cartItemSchema],
    couponCode: { type: String },
  },
  { timestamps: true }
);

export const Cart = mongoose.model<ICart>('Cart', cartSchema);
