import { Router, Request, Response } from 'express';
import { Newsletter } from '../models/Newsletter.js';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    res.status(400).json({ success: false, message: 'Valid email is required' });
    return;
  }
  const existing = await Newsletter.findOne({ email });
  if (existing) {
    res.json({ success: true, message: 'You are already subscribed! Use code FRESH15.', alreadySubscribed: true });
    return;
  }
  await Newsletter.create({ email });
  res.status(201).json({ success: true, message: 'Subscribed! Check your inbox for code FRESH15.' });
});

export default router;
