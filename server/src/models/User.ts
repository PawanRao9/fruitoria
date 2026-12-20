import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = [
  'super_admin',
  'store_admin',
  'inventory_manager',
  'order_manager',
  'delivery_manager',
  'support_agent',
  'marketing_manager',
  'customer',
  'delivery_partner',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type MembershipTier = 'Green Starter' | 'Fresh Explorer' | 'Premium Harvest' | 'Elite Orchard';

export interface IUser extends Document {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  avatar?: string;
  dateOfBirth?: Date;
  role: UserRole;
  preferredLanguage: string;
  preferredCurrency: string;
  dietaryPreferences: string[];
  deliveryPreferences?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  isRestricted: boolean;
  loyaltyPoints: number;
  lifetimePoints: number;
  membershipTier: MembershipTier;
  referralCode: string;
  referredBy?: mongoose.Types.ObjectId;
  notificationPreferences: {
    email: boolean;
    sms: boolean;
    push: boolean;
    whatsapp: boolean;
    promotions: boolean;
  };
  deliveryPartnerProfile?: {
    vehicleType: string;
    vehicleNumber: string;
    isAvailable: boolean;
    currentZone: string;
    rating: number;
    completedDeliveries: number;
    earningsTotal: number;
  };
  recentlyViewed: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, trim: true },
    avatar: { type: String, default: '' },
    dateOfBirth: { type: Date },
    role: { type: String, enum: USER_ROLES, default: 'customer', index: true },
    preferredLanguage: { type: String, default: 'en' },
    preferredCurrency: { type: String, default: 'USD' },
    dietaryPreferences: [{ type: String }],
    deliveryPreferences: { type: String, default: '' },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isRestricted: { type: Boolean, default: false },
    loyaltyPoints: { type: Number, default: 100 }, // Welcome bonus
    lifetimePoints: { type: Number, default: 100 },
    membershipTier: {
      type: String,
      enum: ['Green Starter', 'Fresh Explorer', 'Premium Harvest', 'Elite Orchard'],
      default: 'Green Starter',
    },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      whatsapp: { type: Boolean, default: false },
      promotions: { type: Boolean, default: true },
    },
    deliveryPartnerProfile: {
      vehicleType: { type: String },
      vehicleNumber: { type: String },
      isAvailable: { type: Boolean, default: true },
      currentZone: { type: String, default: 'Central' },
      rating: { type: Number, default: 4.9 },
      completedDeliveries: { type: Number, default: 0 },
      earningsTotal: { type: Number, default: 0 },
    },
    recentlyViewed: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.referralCode) {
    this.referralCode = `FRT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  }
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model<IUser>('User', userSchema);
