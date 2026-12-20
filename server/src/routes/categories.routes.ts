import { Router, Response } from 'express';
import { Category } from '../models/Category.js';

const router = Router();

router.get('/', async (_req, res: Response) => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
  res.json({ success: true, categories });
});

export default router;
