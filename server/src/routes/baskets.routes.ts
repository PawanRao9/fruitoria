import { Router, Response } from 'express';
import { CustomBasket } from '../models/CustomBasket.js';
import { optionalAuth, authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/predefined', async (_req, res: Response) => {
  const baskets = await CustomBasket.find({ isPredefined: true }).populate('fruits.product', 'name slug images price').lean();
  res.json({ success: true, baskets });
});

router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
  const baskets = await CustomBasket.find({ user: req.user!._id, isPredefined: false }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, baskets });
});

router.get('/share/:shareToken', async (req, res: Response) => {
  const basket = await CustomBasket.findOne({ shareToken: req.params.shareToken }).lean();
  if (!basket) {
    res.status(404).json({ success: false, message: 'Basket not found' });
    return;
  }
  res.json({ success: true, basket });
});

router.post('/', optionalAuth, async (req: AuthRequest, res: Response) => {
  const basket = await CustomBasket.create({
    ...req.body,
    user: req.user?._id,
    isPredefined: false,
  });
  res.status(201).json({ success: true, basket });
});

export default router;
