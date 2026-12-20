import { Router, Response } from 'express';
import { Address } from '../models/Address.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const addresses = await Address.find({ user: req.user!._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, addresses });
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user!._id }, { isDefault: false });
  }
  const count = await Address.countDocuments({ user: req.user!._id });
  const address = await Address.create({
    ...req.body,
    user: req.user!._id,
    isDefault: req.body.isDefault || count === 0,
  });
  res.status(201).json({ success: true, address });
});

router.patch('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user!._id }, { isDefault: false });
  }
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user!._id },
    req.body,
    { new: true }
  );
  if (!address) {
    res.status(404).json({ success: false, message: 'Address not found' });
    return;
  }
  res.json({ success: true, address });
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await Address.findOneAndDelete({ _id: req.params.id, user: req.user!._id });
  res.json({ success: true, message: 'Address deleted' });
});

export default router;
