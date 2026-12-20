import { Router, Response } from 'express';
import { Coupon } from '../models/Coupon.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/active', async (_req, res: Response) => {
  const now = new Date();
  const coupons = await Coupon.find({
    isActive: true,
    startDate: { $lte: now },
    expirationDate: { $gte: now },
  }).lean();
  res.json({ success: true, coupons });
});

router.post('/validate', authenticate, async (req: AuthRequest, res: Response) => {
  const { code, subtotal = 0 } = req.body;
  const coupon = await Coupon.findOne({ code: String(code || '').trim().toUpperCase(), isActive: true });
  if (!coupon) {
    res.status(404).json({ success: false, message: 'Invalid coupon code' });
    return;
  }
  const now = new Date();
  if (now < coupon.startDate || now > coupon.expirationDate) {
    res.status(400).json({ success: false, message: 'Coupon has expired' });
    return;
  }
  if (subtotal < coupon.minOrderValue) {
    res.status(400).json({ success: false, message: `Minimum order $${coupon.minOrderValue} required` });
    return;
  }
  res.json({ success: true, coupon });
});

export default router;
