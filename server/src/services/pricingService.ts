import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AppError } from '../middleware/errorHandler.js';
import { MembershipTier } from '../models/User.js';

export interface PricedItemInput {
  productId: string;
  variantLabel: string;
  quantity: number;
  customBasket?: Record<string, unknown>;
}

export interface CalculatedOrderPricing {
  items: {
    product: string;
    name: string;
    image: string;
    sku: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    customBasket?: Record<string, unknown>;
  }[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  loyaltyPointsUsed: number;
  loyaltyDiscount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  loyaltyPointsEarned: number;
}

export function computeTier(lifetimePoints: number): MembershipTier {
  if (lifetimePoints >= 5000) return 'Elite Orchard';
  if (lifetimePoints >= 2000) return 'Premium Harvest';
  if (lifetimePoints >= 500) return 'Fresh Explorer';
  return 'Green Starter';
}

export async function calculateOrderTotals(params: {
  items: PricedItemInput[];
  userId: string;
  userLoyaltyPoints: number;
  couponCode?: string;
  redeemPoints?: number;
}): Promise<CalculatedOrderPricing> {
  if (!params.items.length) {
    throw new AppError('Cart is empty', 400);
  }

  let subtotal = 0;
  const resolvedItems: CalculatedOrderPricing['items'] = [];

  for (const item of params.items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isPublished) {
      throw new AppError(`Product not found or unavailable`, 404);
    }

    const variant = product.variants.find((v) => v.weightLabel === item.variantLabel) || product.variants[0];
    let unitPrice = variant ? variant.price : product.price;
    const availableStock = variant ? variant.stock : product.stock;

    // Server-side recalculation for custom baskets
    if (item.customBasket && Array.isArray((item.customBasket as { fruits?: unknown[] }).fruits)) {
      const cb = item.customBasket as {
        basketSize?: string;
        packaging?: string;
        giftWrap?: boolean;
        fruits: { productId: string; quantity: number }[];
      };
      let basketFruitsTotal = 0;
      for (const bf of cb.fruits) {
        const bfProd = await Product.findById(bf.productId);
        if (bfProd) {
          basketFruitsTotal += bfProd.price * (Number(bf.quantity) || 1);
        }
      }
      const sizeFee = cb.basketSize === 'Small' ? 0 : cb.basketSize === 'Grand' ? 4 : 2;
      const pkgFee = cb.packaging?.includes('Velvet') ? 8.5 : cb.packaging?.includes('Bamboo') ? 4.5 : 0;
      const wrapFee = cb.giftWrap ? 2.5 : 0;
      if (basketFruitsTotal > 0) {
        unitPrice = Number((basketFruitsTotal + sizeFee + pkgFee + wrapFee).toFixed(2));
      }
    }

    if (availableStock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name} (${item.variantLabel}). Available: ${availableStock}`, 400);
    }

    const totalPrice = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += totalPrice;

    resolvedItems.push({
      product: String(product._id),
      name: product.name,
      image: product.images[0] || '',
      sku: variant?.sku || product.sku,
      variantLabel: variant?.weightLabel || item.variantLabel || product.unit,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
      customBasket: item.customBasket,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  let discount = 0;
  let freeDelivery = subtotal >= 45; // Free delivery over $45
  let appliedCouponCode: string | undefined;

  if (params.couponCode) {
    const code = params.couponCode.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code, isActive: true });
    if (!coupon) {
      throw new AppError('Invalid or inactive coupon code', 400);
    }
    const now = new Date();
    if (now < coupon.startDate || now > coupon.expirationDate) {
      throw new AppError('Coupon has expired or is not yet active', 400);
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      throw new AppError('Coupon usage limit reached', 400);
    }
    if (subtotal < coupon.minOrderValue) {
      throw new AppError(`Minimum order value of $${coupon.minOrderValue} required for this coupon`, 400);
    }
    if (coupon.isFirstOrderOnly) {
      const priorOrders = await Order.countDocuments({ user: params.userId, status: { $ne: 'Cancelled' } });
      if (priorOrders > 0) {
        throw new AppError('This coupon is valid on your first order only', 400);
      }
    }

    if (coupon.discountType === 'percentage') {
      discount = (subtotal * coupon.discountAmount) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else if (coupon.discountType === 'fixed') {
      discount = Math.min(coupon.discountAmount, subtotal);
    } else if (coupon.discountType === 'free_delivery') {
      freeDelivery = true;
    } else if (coupon.discountType === 'bogo') {
      // 25% effective discount for BOGO basket simulation when >= 2 items
      const totalQty = resolvedItems.reduce((s, i) => s + i.quantity, 0);
      if (totalQty >= 2) {
        discount = Number((subtotal * 0.2).toFixed(2));
      }
    }

    discount = Number(discount.toFixed(2));
    appliedCouponCode = coupon.code;
  }

  // Loyalty points redemption: 100 points = $1.00, capped at 30% of subtotal
  let loyaltyPointsUsed = 0;
  let loyaltyDiscount = 0;
  if (params.redeemPoints && params.redeemPoints > 0) {
    const usablePoints = Math.min(params.redeemPoints, params.userLoyaltyPoints);
    const maxDiscountAllowed = Number(((subtotal - discount) * 0.3).toFixed(2));
    const maxPointsAllowed = Math.floor(maxDiscountAllowed * 100);
    loyaltyPointsUsed = Math.min(usablePoints, maxPointsAllowed);
    loyaltyDiscount = Number((loyaltyPointsUsed / 100).toFixed(2));
  }

  const deliveryFee = freeDelivery ? 0 : 4.99;
  const taxableAmount = Math.max(0, subtotal - discount - loyaltyDiscount);
  const tax = Number((taxableAmount * 0.05).toFixed(2)); // 5% fresh produce tax
  const total = Number((taxableAmount + deliveryFee + tax).toFixed(2));
  const loyaltyPointsEarned = Math.max(10, Math.floor(total * 2)); // 2 pts per $1

  return {
    items: resolvedItems,
    subtotal,
    discount,
    couponCode: appliedCouponCode,
    loyaltyPointsUsed,
    loyaltyDiscount,
    deliveryFee,
    tax,
    total,
    loyaltyPointsEarned,
  };
}
