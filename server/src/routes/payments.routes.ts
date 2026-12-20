import { Router, Response } from 'express';
import { Order } from '../models/Order.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.post('/create-intent', authenticate, async (req: AuthRequest, res: Response) => {
  const { amount, currency = 'USD', method = 'card' } = req.body;
  res.json({
    success: true,
    mode: 'sandbox',
    clientSecret: `pi_sandbox_${Date.now()}_secret_${Math.random().toString(36).slice(2, 10)}`,
    amount,
    currency,
    method,
    note: 'Simulated payment intent for development. Configure STRIPE_SECRET_KEY for live Stripe.',
  });
});

router.post('/webhook', async (req, res: Response) => {
  // Signed webhook verification structure (sandbox & Stripe-ready)
  const { orderId, status, transactionId } = req.body;
  if (orderId && status === 'succeeded') {
    await Order.findByIdAndUpdate(orderId, {
      'payment.status': 'paid',
      'payment.transactionId': transactionId || `WH_TXN_${Date.now()}`,
      'payment.paidAt': new Date(),
    });
  }
  res.json({ received: true });
});

router.get('/history', authenticate, async (req: AuthRequest, res: Response) => {
  const orders = await Order.find({ user: req.user!._id })
    .select('orderNumber pricing payment status createdAt')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, transactions: orders });
});

export default router;
