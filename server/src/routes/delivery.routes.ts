import { Router, Response } from 'express';
import { Order, ORDER_STATUSES } from '../models/Order.js';
import { User } from '../models/User.js';
import { authenticate, requireRoles, AuthRequest } from '../middleware/auth.js';
import { emitOrderUpdate } from '../sockets/socket.js';

const router = Router();

router.use(authenticate, requireRoles('delivery_partner', 'delivery_manager', 'super_admin'));

router.get('/assigned', async (req: AuthRequest, res: Response) => {
  const filter = req.user!.role === 'delivery_partner' ? { deliveryPartner: req.user!._id } : {};
  const orders = await Order.find(filter)
    .populate('user', 'fullName phone')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, orders });
});

router.patch('/availability', async (req: AuthRequest, res: Response) => {
  const { isAvailable } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user!._id,
    { 'deliveryPartnerProfile.isAvailable': Boolean(isAvailable) },
    { new: true }
  );
  res.json({ success: true, user });
});

router.patch('/orders/:id/status', async (req: AuthRequest, res: Response) => {
  const { status, note, proofOfDelivery } = req.body;
  if (!ORDER_STATUSES.includes(status)) {
    res.status(400).json({ success: false, message: 'Invalid order status' });
    return;
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }
  order.status = status;
  order.timeline.push({
    status,
    timestamp: new Date(),
    note: note || `Updated by delivery partner`,
    updatedBy: req.user!._id,
  });
  if (status === 'Delivered') {
    order.proofOfDelivery = {
      deliveredAt: new Date(),
      notes: proofOfDelivery?.notes || 'Delivered fresh to recipient',
      recipientSignature: proofOfDelivery?.recipientSignature || 'Confirmed',
    };
    if (order.payment.method === 'cod') {
      order.payment.status = 'paid';
      order.payment.paidAt = new Date();
    }
    if (order.deliveryPartner) {
      await User.findByIdAndUpdate(order.deliveryPartner, {
        $inc: {
          'deliveryPartnerProfile.completedDeliveries': 1,
          'deliveryPartnerProfile.earningsTotal': 5.5,
        },
      });
    }
  }
  await order.save();
  emitOrderUpdate(String(order._id), String(order.user), order);
  res.json({ success: true, order });
});

export default router;
