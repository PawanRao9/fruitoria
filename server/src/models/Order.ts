import mongoose, { Schema, Document } from 'mongoose';

export const ORDER_STATUSES = [
  'Order placed',
  'Payment confirmed',
  'Order accepted',
  'Picking products',
  'Quality checking',
  'Packed',
  'Dispatched',
  'Out for delivery',
  'Delivered',
  'Cancelled',
  'Return requested',
  'Refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  name: string;
  image: string;
  sku: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customBasket?: Record<string, unknown>;
}

export interface IOrderTimeline {
  status: OrderStatus;
  timestamp: Date;
  note: string;
  updatedBy?: mongoose.Types.ObjectId;
}

export interface IOrder extends Document {
  orderNumber: string;
  user: mongoose.Types.ObjectId;
  idempotencyKey?: string;
  items: IOrderItem[];
  shippingAddress: {
    label: string;
    recipientName: string;
    phone: string;
    street: string;
    apartment?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    deliveryInstructions?: string;
  };
  deliverySlot: {
    date: string;
    timeWindow: string;
  };
  pricing: {
    subtotal: number;
    discount: number;
    couponCode?: string;
    loyaltyPointsUsed: number;
    loyaltyDiscount: number;
    deliveryFee: number;
    tax: number;
    total: number;
    currency: string;
  };
  payment: {
    method: 'card' | 'upi' | 'wallet' | 'apple_pay' | 'google_pay' | 'net_banking' | 'cod';
    status: 'pending' | 'paid' | 'failed' | 'refunded';
    provider: 'stripe_sandbox' | 'razorpay_sandbox' | 'cod';
    transactionId?: string;
    isSimulated: boolean;
    paidAt?: Date;
    refundedAt?: Date;
    refundReason?: string;
  };
  status: OrderStatus;
  timeline: IOrderTimeline[];
  deliveryPartner?: mongoose.Types.ObjectId;
  estimatedDelivery?: Date;
  proofOfDelivery?: {
    deliveredAt: Date;
    recipientSignature?: string;
    photoUrl?: string;
    notes?: string;
  };
  customerRating?: {
    rating: number;
    comment?: string;
    ratedAt: Date;
  };
  loyaltyPointsEarned: number;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    idempotencyKey: { type: String, unique: true, sparse: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        image: { type: String, default: '' },
        sku: { type: String, required: true },
        variantLabel: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
        customBasket: { type: Schema.Types.Mixed },
      },
    ],
    shippingAddress: {
      label: String,
      recipientName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      apartment: String,
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'United States' },
      deliveryInstructions: String,
    },
    deliverySlot: {
      date: { type: String, required: true },
      timeWindow: { type: String, required: true },
    },
    pricing: {
      subtotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      couponCode: String,
      loyaltyPointsUsed: { type: Number, default: 0 },
      loyaltyDiscount: { type: Number, default: 0 },
      deliveryFee: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      total: { type: Number, required: true },
      currency: { type: String, default: 'USD' },
    },
    payment: {
      method: {
        type: String,
        enum: ['card', 'upi', 'wallet', 'apple_pay', 'google_pay', 'net_banking', 'cod'],
        required: true,
      },
      status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
      provider: { type: String, enum: ['stripe_sandbox', 'razorpay_sandbox', 'cod'], default: 'stripe_sandbox' },
      transactionId: String,
      isSimulated: { type: Boolean, default: true },
      paidAt: Date,
      refundedAt: Date,
      refundReason: String,
    },
    status: { type: String, enum: ORDER_STATUSES, default: 'Order placed', index: true },
    timeline: [
      {
        status: { type: String, enum: ORDER_STATUSES, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String, default: '' },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    deliveryPartner: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    estimatedDelivery: Date,
    proofOfDelivery: {
      deliveredAt: Date,
      recipientSignature: String,
      photoUrl: String,
      notes: String,
    },
    customerRating: {
      rating: { type: Number, min: 1, max: 5 },
      comment: String,
      ratedAt: Date,
    },
    loyaltyPointsEarned: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', orderSchema);
