import { Router, Request, Response } from 'express';
import { Recipe } from '../models/Recipe.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const { category } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = {};
  if (category && category !== 'all') filter.category = category;
  const recipes = await Recipe.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, recipes });
});

router.get('/:slug', async (req: Request, res: Response) => {
  const recipe = await Recipe.findOne({ slug: req.params.slug }).lean();
  if (!recipe) {
    res.status(404).json({ success: false, message: 'Recipe not found' });
    return;
  }
  res.json({ success: true, recipe });
});

export default router;
