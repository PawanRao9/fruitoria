import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction.js';
import { Notification } from '../models/Notification.js';
import { env } from '../config/env.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

function signToken(userId: string): string {
  return jwt.sign({ userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  referralCode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', validate(registerSchema), async (req, res: Response) => {
  try {
    const { fullName, email, password, phone, referralCode } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ success: false, message: 'An account with this email already exists' });
      return;
    }

    let referredBy;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.trim().toUpperCase() });
      if (referrer) {
        referredBy = referrer._id;
        referrer.loyaltyPoints += 250;
        referrer.lifetimePoints += 250;
        await referrer.save();
        await LoyaltyTransaction.create({
          user: referrer._id,
          points: 250,
          type: 'referral',
          description: `Referral bonus for inviting ${fullName}`,
        });
      }
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      password,
      phone,
      referredBy,
      loyaltyPoints: referredBy ? 200 : 100,
      lifetimePoints: referredBy ? 200 : 100,
    });

    await LoyaltyTransaction.create({
      user: user._id,
      points: user.loyaltyPoints,
      type: 'bonus',
      description: 'Welcome bonus — FRUITORA Fresh Rewards',
    });

    await Notification.create({
      user: user._id,
      title: 'Welcome to FRUITORA!',
      message: `You received ${user.loyaltyPoints} Fresh Rewards points to get started.`,
      type: 'loyalty',
      link: '/dashboard',
    });

    const token = signToken(String(user._id));
    res.cookie('fruitora_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const userObj = user.toObject();
    delete (userObj as { password?: string }).password;

    res.status(201).json({ success: true, token, user: userObj });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/login', validate(loginSchema), async (req, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }
    if (!user.isActive || user.isRestricted) {
      res.status(403).json({ success: false, message: 'Account is inactive or restricted' });
      return;
    }

    const token = signToken(String(user._id));
    res.cookie('fruitora_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const userObj = user.toObject();
    delete (userObj as { password?: string }).password;

    res.json({ success: true, token, user: userObj });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/logout', (_req, res: Response) => {
  res.clearCookie('fruitora_token', { httpOnly: true, sameSite: 'lax', path: '/' });
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  res.json({ success: true, user: req.user });
});

router.patch('/profile', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const allowed = [
      'fullName',
      'phone',
      'avatar',
      'dateOfBirth',
      'preferredLanguage',
      'preferredCurrency',
      'dietaryPreferences',
      'deliveryPreferences',
      'notificationPreferences',
    ];
    const updates: Record<string, unknown> = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const updated = await User.findByIdAndUpdate(req.user!._id, updates, { new: true });
    res.json({ success: true, user: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/change-password', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
      return;
    }
    const user = await User.findById(req.user!._id).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
      res.status(400).json({ success: false, message: 'Current password is incorrect' });
      return;
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/forgot-password', async (req, res: Response) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ success: false, message: 'Email is required' });
    return;
  }
  res.json({
    success: true,
    message: 'If an account exists for that email, password reset instructions have been dispatched (sandbox mode).',
  });
});

router.delete('/account', authenticate, async (req: AuthRequest, res: Response) => {
  await User.findByIdAndUpdate(req.user!._id, { isActive: false });
  res.clearCookie('fruitora_token');
  res.json({ success: true, message: 'Account deactivated' });
});

export default router;
