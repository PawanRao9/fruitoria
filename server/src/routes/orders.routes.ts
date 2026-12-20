import { Router, Response } from 'express';
import { Order } from '../models/Order.js';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { User } from '../models/User.js';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction.js';
import { Notification } from '../models/Notification.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { calculateOrderTotals, computeTier } from '../services/pricingService.js';
import { emitOrderUpdate } from '../sockets/socket.js';

const router = Router();

router.post('/preview', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { items, couponCode, redeemPoints } = req.body;
    const pricing = await calculateOrderTotals({
      items,
      userId: String(req.user!._id),
      userLoyaltyPoints: req.user!.loyaltyPoints,
      couponCode,
      redeemPoints,
    });
    res.json({ success: true, pricing });
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode || 400;
    res.status(status).json({ success: false, message: (err as Error).message });
  }
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const {
      items,
      shippingAddress,
      deliverySlot,
      couponCode,
      redeemPoints,
      paymentMethod = 'card',
      idempotencyKey,
    } = req.body;

    if (idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey, user: req.user!._id });
      if (existing) {
        res.json({ success: true, order: existing, duplicatePrevented: true });
        return;
      }
    }

    const pricing = await calculateOrderTotals({
      items,
      userId: String(req.user!._id),
      userLoyaltyPoints: req.user!.loyaltyPoints,
      couponCode,
      redeemPoints,
    });

    // Atomic stock decrement to prevent overselling
    for (const item of pricing.items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity, soldCount: item.quantity },
        },
        { new: true }
      );
      if (!updated) {
        res.status(409).json({
          success: false,
          message: `Insufficient stock for ${item.name} during checkout`,
        });
        return;
      }
      // Also decrement matching variant stock if present
      await Product.updateOne(
        { _id: item.product, 'variants.weightLabel': item.variantLabel, 'variants.stock': { $gte: item.quantity } },
        { $inc: { 'variants.$.stock': -item.quantity } }
      );
    }

    if (pricing.couponCode) {
      await Coupon.updateOne({ code: pricing.couponCode }, { $inc: { usedCount: 1 } });
    }

    const orderNumber = `FRT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const isCod = paymentMethod === 'cod';

    const order = await Order.create({
      orderNumber,
      user: req.user!._id,
      idempotencyKey,
      items: pricing.items,
      shippingAddress,
      deliverySlot: deliverySlot || { date: new Date().toISOString().slice(0, 10), timeWindow: '09:00 AM - 12:00 PM' },
      pricing: {
        subtotal: pricing.subtotal,
        discount: pricing.discount,
        couponCode: pricing.couponCode,
        loyaltyPointsUsed: pricing.loyaltyPointsUsed,
        loyaltyDiscount: pricing.loyaltyDiscount,
        deliveryFee: pricing.deliveryFee,
        tax: pricing.tax,
        total: pricing.total,
        currency: req.user!.preferredCurrency || 'USD',
      },
      payment: {
        method: paymentMethod,
        status: isCod ? 'pending' : 'paid',
        provider: isCod ? 'cod' : 'stripe_sandbox',
        transactionId: isCod ? undefined : `SIM_TXN_${Date.now()}`,
        isSimulated: true,
        paidAt: isCod ? undefined : new Date(),
      },
      status: isCod ? 'Order placed' : 'Payment confirmed',
      timeline: [
        { status: 'Order placed', timestamp: new Date(), note: 'Order received by FRUITORA' },
        ...(isCod
          ? []
          : [{ status: 'Payment confirmed' as const, timestamp: new Date(), note: 'Sandbox payment verified' }]),
      ],
      estimatedDelivery: new Date(Date.now() + 3 * 60 * 60 * 1000),
      loyaltyPointsEarned: pricing.loyaltyPointsEarned,
    });

    // Update user loyalty points
    const user = await User.findById(req.user!._id);
    if (user) {
      if (pricing.loyaltyPointsUsed > 0) {
        user.loyaltyPoints = Math.max(0, user.loyaltyPoints - pricing.loyaltyPointsUsed);
        await LoyaltyTransaction.create({
          user: user._id,
          points: -pricing.loyaltyPointsUsed,
          type: 'redeem',
          description: `Redeemed on order ${order.orderNumber}`,
          orderId: order._id,
        });
      }
      user.loyaltyPoints += pricing.loyaltyPointsEarned;
      user.lifetimePoints += pricing.loyaltyPointsEarned;
      user.membershipTier = computeTier(user.lifetimePoints);
      await user.save();

      await LoyaltyTransaction.create({
        user: user._id,
        points: pricing.loyaltyPointsEarned,
        type: 'earn',
        description: `Earned from order ${order.orderNumber}`,
        orderId: order._id,
      });
    }

    await Notification.create({
      user: req.user!._id,
      title: `Order ${order.orderNumber} Confirmed!`,
      message: `Your fresh fruit order ($${order.pricing.total.toFixed(2)}) is confirmed and being prepared.`,
      type: 'order',
      link: `/orders/${order._id}`,
    });

    // Clear user's cart
    await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [], couponCode: undefined });

    res.status(201).json({ success: true, order });
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode || 500;
    res.status(status).json({ success: false, message: (err as Error).message });
  }
});

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const orders = await Order.find({ user: req.user!._id })
    .sort({ createdAt: -1 })
    .populate('deliveryPartner', 'fullName phone deliveryPartnerProfile')
    .lean();
  res.json({ success: true, orders });
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!._id })
    .populate('deliveryPartner', 'fullName phone deliveryPartnerProfile')
    .lean();
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  res.json({ success: true, order });
});

router.post('/:id/cancel', authenticate, async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!._id });
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  const nonCancellable = ['Dispatched', 'Out for delivery', 'Delivered', 'Cancelled', 'Refunded'];
  if (nonCancellable.includes(order.status)) {
    res.status(400).json({ success: false, message: `Order cannot be cancelled once ${order.status}` });
    return;
  }

  // Restore stock
  for (const item of order.items) {
    await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity, soldCount: -item.quantity } });
  }

  order.status = 'Cancelled';
  if (order.payment.status === 'paid') {
    order.payment.status = 'refunded';
    order.payment.refundedAt = new Date();
    order.payment.refundReason = req.body.reason || 'Cancelled by customer';
  }
  order.timeline.push({
    status: 'Cancelled',
    timestamp: new Date(),
    note: req.body.reason || 'Cancelled by customer',
    updatedBy: req.user!._id,
  });
  await order.save();

  emitOrderUpdate(String(order._id), String(order.user), order);
  res.json({ success: true, order });
});

router.post('/:id/refund-request', authenticate, async (req: AuthRequest, res: Response) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user!._id });
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  order.status = 'Return requested';
  order.timeline.push({
    status: 'Return requested',
    timestamp: new Date(),
    note: req.body.reason || 'Customer requested return/refund',
    updatedBy: req.user!._id,
  });
  await order.save();
  emitOrderUpdate(String(order._id), String(order.user), order);
  res.json({ success: true, order });
});

router.post('/:id/rate', authenticate, async (req: AuthRequest, res: Response) => {
  const { rating, comment } = req.body;
  const order = await Order.findOne({ _id: req.params.id, user: req.user!._id });
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  order.customerRating = { rating: Number(rating), comment, ratedAt: new Date() };
  await order.save();
  res.json({ success: true, order });
});

export default router;
