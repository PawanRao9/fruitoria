import { Router, Response } from 'express';
import { SupportTicket } from '../models/SupportTicket.js';
import { optionalAuth, authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, async (req: AuthRequest, res: Response) => {
  const { name, email, orderNumber, category, subject, message } = req.body;
  const ticketNumber = `TKT-${Date.now().toString().slice(-6)}`;
  const ticket = await SupportTicket.create({
    ticketNumber,
    user: req.user?._id,
    name: name || req.user?.fullName || 'Guest',
    email: email || req.user?.email,
    orderNumber,
    category: category || 'general',
    subject,
    messages: [
      {
        senderRole: 'customer',
        senderName: name || req.user?.fullName || 'Customer',
        message,
        timestamp: new Date(),
      },
    ],
  });
  res.status(201).json({ success: true, ticket });
});

router.get('/my', authenticate, async (req: AuthRequest, res: Response) => {
  const tickets = await SupportTicket.find({ user: req.user!._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, tickets });
});

router.post('/:id/reply', authenticate, async (req: AuthRequest, res: Response) => {
  const ticket = await SupportTicket.findOne({ _id: req.params.id, user: req.user!._id });
  if (!ticket) {
    res.status(404).json({ success: false, message: 'Ticket not found' });
    return;
  }
  ticket.messages.push({
    senderRole: 'customer',
    senderName: req.user!.fullName,
    message: req.body.message,
    timestamp: new Date(),
  });
  await ticket.save();
  res.json({ success: true, ticket });
});

export default router;
