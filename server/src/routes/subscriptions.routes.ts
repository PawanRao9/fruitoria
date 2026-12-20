import { Router, Response } from 'express';
import { Subscription } from '../models/Subscription.js';
import { Notification } from '../models/Notification.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

export const SUBSCRIPTION_PLANS = [
  {
    id: 'daily-fresh',
    planName: 'Daily Fresh',
    tagline: 'Morning orchard harvest at your doorstep every day',
    basePrice: 14.99,
    frequency: 'daily',
    boxSize: 'Small (2kg)',
    badge: 'Most Fresh',
    features: ['2kg handpicked daily fruits', 'Zero delivery fee', 'Pause or skip anytime', '2x Fresh Rewards points'],
  },
  {
    id: 'weekly-fresh',
    planName: 'Weekly Fresh',
    tagline: 'A curated weekly box of seasonal & everyday favorites',
    basePrice: 29.99,
    frequency: 'weekly',
    boxSize: 'Medium (4kg)',
    badge: 'Most Popular',
    features: ['4kg mixed seasonal fruits', 'Custom fruit preferences', 'Free priority morning slot', 'Complimentary recipe card'],
  },
  {
    id: 'family-plan',
    planName: 'Family Plan',
    tagline: 'Abundant nutrition for households & fruit-loving families',
    basePrice: 49.99,
    frequency: 'weekly',
    boxSize: 'Large (7kg)',
    badge: 'Best Value',
    features: ['7kg family-sized harvest', 'Kid-friendly sweet picks', 'Free insulated eco-crate', '10% extra member discount'],
  },
  {
    id: 'premium-organic',
    planName: 'Premium Organic Plan',
    tagline: '100% USDA-certified organic & exotic orchard selections',
    basePrice: 64.99,
    frequency: 'weekly',
    boxSize: 'Medium (4kg)',
    badge: 'Certified Organic',
    features: ['100% certified organic fruits', 'Includes exotic & imported picks', 'Farm traceability certificate', 'Priority concierge support'],
  },
  {
    id: 'office-fruit',
    planName: 'Office Fruit Plan',
    tagline: 'Keep your team energized with crisp, ready-to-eat fruit',
    basePrice: 89.99,
    frequency: 'weekly',
    boxSize: 'Office (12kg)',
    badge: 'For Teams',
    features: ['12kg desk-ready washed fruits', 'Dedicated account billing', 'Flexible Monday/Wednesday drops', 'Custom pantry mix'],
  },
];

router.get('/plans', (_req, res: Response) => {
  res.json({ success: true, plans: SUBSCRIPTION_PLANS });
});

router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
  const subscriptions = await Subscription.find({ user: req.user!._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, subscriptions });
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const {
      planName,
      frequency = 'weekly',
      boxSize = 'Medium (4kg)',
      fruitPreferences = [],
      excludedFruits = [],
      deliveryAddress,
      paymentMethod = 'card',
      consentAccepted = true,
    } = req.body;

    if (!consentAccepted) {
      res.status(400).json({ success: false, message: 'Recurring billing consent is required' });
      return;
    }

    const plan = SUBSCRIPTION_PLANS.find((p) => p.planName === planName);
    const pricePerDelivery = plan ? plan.basePrice : 34.99;

    const sub = await Subscription.create({
      user: req.user!._id,
      planName: planName || 'Custom Subscription',
      frequency,
      boxSize,
      fruitPreferences,
      excludedFruits,
      pricePerDelivery,
      status: 'active',
      nextDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      deliveryAddress,
      paymentMethod,
      consentAccepted,
      billingHistory: [
        {
          date: new Date(),
          amount: pricePerDelivery,
          status: 'paid',
          invoiceNumber: `SUB-${Date.now().toString().slice(-6)}`,
        },
      ],
    });

    await Notification.create({
      user: req.user!._id,
      title: `${sub.planName} Activated!`,
      message: `Your ${sub.frequency} fruit box is scheduled for ${sub.nextDeliveryDate.toDateString()}.`,
      type: 'subscription',
      link: '/dashboard',
    });

    res.status(201).json({ success: true, subscription: sub });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.patch('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const sub = await Subscription.findOneAndUpdate(
    { _id: req.params.id, user: req.user!._id },
    req.body,
    { new: true }
  );
  if (!sub) {
    res.status(404).json({ success: false, message: 'Subscription not found' });
    return;
  }
  res.json({ success: true, subscription: sub });
});

router.post('/:id/skip', authenticate, async (req: AuthRequest, res: Response) => {
  const sub = await Subscription.findOne({ _id: req.params.id, user: req.user!._id });
  if (!sub) {
    res.status(404).json({ success: false, message: 'Subscription not found' });
    return;
  }
  sub.skippedDates.push(sub.nextDeliveryDate);
  const days = sub.frequency === 'daily' ? 1 : sub.frequency === 'biweekly' ? 14 : sub.frequency === 'monthly' ? 30 : 7;
  sub.nextDeliveryDate = new Date(sub.nextDeliveryDate.getTime() + days * 24 * 60 * 60 * 1000);
  await sub.save();
  res.json({ success: true, subscription: sub });
});

export default router;
