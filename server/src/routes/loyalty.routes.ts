import { Router, Response } from 'express';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const transactions = await LoyaltyTransaction.find({ user: req.user!._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json({
    success: true,
    loyaltyPoints: req.user!.loyaltyPoints,
    lifetimePoints: req.user!.lifetimePoints,
    membershipTier: req.user!.membershipTier,
    referralCode: req.user!.referralCode,
    transactions,
  });
});

export default router;
