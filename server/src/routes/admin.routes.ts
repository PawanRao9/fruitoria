import { Router, Response } from 'express';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User, USER_ROLES } from '../models/User.js';
import { Coupon } from '../models/Coupon.js';
import { Subscription } from '../models/Subscription.js';
import { SupportTicket } from '../models/SupportTicket.js';
import { AuditLog } from '../models/AuditLog.js';
import { Notification } from '../models/Notification.js';
import { Newsletter } from '../models/Newsletter.js';
import { authenticate, requireRoles, ADMIN_ROLES, AuthRequest } from '../middleware/auth.js';
import { logAudit } from '../services/auditService.js';
import { emitOrderUpdate } from '../sockets/socket.js';

const router = Router();

router.use(authenticate, requireRoles(...ADMIN_ROLES));

router.get('/analytics', async (_req: AuthRequest, res: Response) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    refundRequests,
    totalCustomers,
    newCustomersToday,
    activeSubscriptions,
    revenueAgg,
    todayRevenueAgg,
    subRevenueAgg,
    bestSellingProducts,
    lowStockProducts,
    inventoryAgg,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ['Order placed', 'Payment confirmed', 'Order accepted', 'Picking products', 'Quality checking', 'Packed'] } }),
    Order.countDocuments({ status: 'Delivered' }),
    Order.countDocuments({ status: 'Cancelled' }),
    Order.countDocuments({ status: { $in: ['Return requested', 'Refunded'] } }),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'customer', createdAt: { $gte: startOfDay } }),
    Subscription.countDocuments({ status: 'active' }),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$pricing.total' }, avg: { $avg: '$pricing.total' } } }]),
    Order.aggregate([{ $match: { createdAt: { $gte: startOfDay }, status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$pricing.total' } } }]),
    Subscription.aggregate([{ $match: { status: 'active' } }, { $group: { _id: null, total: { $sum: '$pricePerDelivery' } } }]),
    Product.find({ isPublished: true }).sort({ soldCount: -1 }).limit(5).select('name soldCount price stock images categoryName').lean(),
    Product.find({ stock: { $lte: 20 } }).sort({ stock: 1 }).limit(10).select('name sku stock price categoryName').lean(),
    Product.aggregate([{ $group: { _id: null, value: { $sum: { $multiply: ['$price', '$stock'] } } } }]),
    Order.find().sort({ createdAt: -1 }).limit(8).populate('user', 'fullName email').lean(),
  ]);

  res.json({
    success: true,
    metrics: {
      totalRevenue: Number((revenueAgg[0]?.total || 0).toFixed(2)),
      todayRevenue: Number((todayRevenueAgg[0]?.total || 0).toFixed(2)),
      averageOrderValue: Number((revenueAgg[0]?.avg || 0).toFixed(2)),
      subscriptionRevenue: Number((subRevenueAgg[0]?.total || 0).toFixed(2)),
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      refundRequests,
      totalCustomers,
      newCustomersToday,
      activeSubscriptions,
      inventoryValue: Number((inventoryAgg[0]?.value || 0).toFixed(2)),
    },
    bestSellingProducts,
    lowStockProducts,
    recentOrders,
  });
});

// Product Management
router.get('/products', async (_req: AuthRequest, res: Response) => {
  const products = await Product.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, products });
});

router.post('/products', requireRoles('store_admin', 'inventory_manager'), async (req: AuthRequest, res: Response) => {
  const product = await Product.create(req.body);
  await logAudit({ actor: req.user!, action: 'CREATE_PRODUCT', resource: 'Product', resourceId: String(product._id), details: { name: product.name } });
  res.status(201).json({ success: true, product });
});

router.patch('/products/:id', requireRoles('store_admin', 'inventory_manager'), async (req: AuthRequest, res: Response) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!product) {
    res.status(404).json({ success: false, message: 'Product not found' });
    return;
  }
  await logAudit({ actor: req.user!, action: 'UPDATE_PRODUCT', resource: 'Product', resourceId: String(product._id), details: req.body });
  res.json({ success: true, product });
});

router.delete('/products/:id', requireRoles('store_admin'), async (req: AuthRequest, res: Response) => {
  await Product.findByIdAndDelete(req.params.id);
  await logAudit({ actor: req.user!, action: 'DELETE_PRODUCT', resource: 'Product', resourceId: String(req.params.id) });
  res.json({ success: true, message: 'Product deleted' });
});

// Order Management
router.get('/orders', requireRoles('store_admin', 'order_manager', 'delivery_manager', 'support_agent'), async (_req: AuthRequest, res: Response) => {
  const orders = await Order.find()
    .populate('user', 'fullName email phone')
    .populate('deliveryPartner', 'fullName phone')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, orders });
});

router.patch('/orders/:id/status', requireRoles('store_admin', 'order_manager', 'delivery_manager'), async (req: AuthRequest, res: Response) => {
  const { status, note, deliveryPartnerId } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  if (status && ORDER_STATUSES.includes(status)) {
    order.status = status;
    order.timeline.push({ status, timestamp: new Date(), note: note || `Status updated to ${status}`, updatedBy: req.user!._id });
    if (status === 'Refunded') {
      order.payment.status = 'refunded';
      order.payment.refundedAt = new Date();
    }
  }
  if (deliveryPartnerId) {
    order.deliveryPartner = deliveryPartnerId;
  }
  await order.save();

  await Notification.create({
    user: order.user,
    title: `Order ${order.orderNumber}: ${order.status}`,
    message: note || `Your order status is now ${order.status}.`,
    type: 'order',
    link: `/orders/${order._id}`,
  });

  await logAudit({ actor: req.user!, action: 'UPDATE_ORDER', resource: 'Order', resourceId: String(order._id), details: { status, deliveryPartnerId } });
  emitOrderUpdate(String(order._id), String(order.user), order);
  res.json({ success: true, order });
});

// Customers & Staff Management
router.get('/users', requireRoles('store_admin', 'support_agent', 'delivery_manager'), async (_req: AuthRequest, res: Response) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, users });
});

router.patch('/users/:id/role', requireRoles('super_admin', 'store_admin'), async (req: AuthRequest, res: Response) => {
  const { role, isRestricted } = req.body;
  const updates: Record<string, unknown> = {};
  if (role && USER_ROLES.includes(role)) updates.role = role;
  if (isRestricted !== undefined) updates.isRestricted = Boolean(isRestricted);
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  await logAudit({ actor: req.user!, action: 'UPDATE_USER_ACCESS', resource: 'User', resourceId: String(req.params.id), details: updates });
  res.json({ success: true, user });
});

// Coupons Management
router.get('/coupons', requireRoles('store_admin', 'marketing_manager'), async (_req: AuthRequest, res: Response) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, coupons });
});

router.post('/coupons', requireRoles('store_admin', 'marketing_manager'), async (req: AuthRequest, res: Response) => {
  const coupon = await Coupon.create(req.body);
  await logAudit({ actor: req.user!, action: 'CREATE_COUPON', resource: 'Coupon', resourceId: String(coupon._id), details: { code: coupon.code } });
  res.status(201).json({ success: true, coupon });
});

router.delete('/coupons/:id', requireRoles('store_admin', 'marketing_manager'), async (req: AuthRequest, res: Response) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Support Tickets
router.get('/tickets', requireRoles('store_admin', 'support_agent'), async (_req: AuthRequest, res: Response) => {
  const tickets = await SupportTicket.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, tickets });
});

router.post('/tickets/:id/reply', requireRoles('store_admin', 'support_agent'), async (req: AuthRequest, res: Response) => {
  const ticket = await SupportTicket.findById(req.params.id);
  if (!ticket) {
    res.status(404).json({ success: false, message: 'Ticket not found' });
    return;
  }
  ticket.messages.push({
    senderRole: 'support_agent',
    senderName: req.user!.fullName,
    message: req.body.message,
    timestamp: new Date(),
  });
  if (req.body.status) ticket.status = req.body.status;
  await ticket.save();
  res.json({ success: true, ticket });
});

// Audit Logs
router.get('/audit-logs', requireRoles('super_admin', 'store_admin'), async (_req: AuthRequest, res: Response) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({ success: true, logs });
});

// Newsletter Subscribers
router.get('/newsletter', requireRoles('super_admin', 'store_admin', 'marketing_manager'), async (_req: AuthRequest, res: Response) => {
  const subscribers = await Newsletter.find().sort({ subscribedAt: -1 }).lean();
  res.json({ success: true, subscribers });
});

export default router;
