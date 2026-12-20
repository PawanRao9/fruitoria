import { Router, Request, Response } from 'express';
import { Product } from '../models/Product.js';
import { Recipe } from '../models/Recipe.js';

const router = Router();

router.post('/assistant', async (req: Request, res: Response) => {
  try {
    const message = String(req.body.message || '').trim();
    const lower = message.toLowerCase();

    let reply = '';
    let recommendedProducts: unknown[] = [];

    if (lower.includes('seasonal') || lower.includes('season')) {
      recommendedProducts = await Product.find({ isPublished: true, isSeasonal: true }).limit(4).lean();
      reply =
        'Here are our freshest seasonal orchard picks right now! These are harvested at peak ripeness for maximum flavor and nutrition.';
    } else if (lower.includes('organic')) {
      recommendedProducts = await Product.find({ isPublished: true, isOrganic: true }).limit(4).lean();
      reply = 'Our 100% certified organic fruits are grown without synthetic pesticides. Here are our top organic picks:';
    } else if (lower.includes('smoothie') || lower.includes('sweet') || lower.includes('tropical')) {
      const profile = lower.includes('smoothie') ? 'Smoothie' : lower.includes('tropical') ? 'Tropical' : 'Sweet';
      recommendedProducts = await Product.find({
        isPublished: true,
        $or: [{ tasteProfile: new RegExp(profile, 'i') }, { tags: new RegExp(profile, 'i') }],
      })
        .limit(4)
        .lean();
      reply = `Great choice! Here are our top ${profile.toLowerCase()} fruits that customers love:`;
    } else if (lower.includes('low calorie') || lower.includes('diet') || lower.includes('fitness')) {
      recommendedProducts = await Product.find({ isPublished: true, 'nutrition.calories': { $lte: 65 } })
        .sort({ 'nutrition.calories': 1 })
        .limit(4)
        .lean();
      reply =
        'For light, refreshing nutrition (informational only, not medical advice), these low-calorie fruits are packed with vitamins and fiber:';
    } else if (lower.includes('recipe') || lower.includes('salad') || lower.includes('bowl')) {
      const recipes = await Recipe.find().limit(2).lean();
      recommendedProducts = await Product.find({ isPublished: true, isBestSeller: true }).limit(3).lean();
      reply = recipes.length
        ? `Try "${recipes[0].title}" (${recipes[0].prepTime}, ${recipes[0].calories} kcal). You can add the fresh ingredients directly from our Recipes page!`
        : 'Explore our Healthy Recipes page for chef-crafted smoothies, bowls, and salads!';
    } else if (lower.includes('storage') || lower.includes('store') || lower.includes('fresh')) {
      reply =
        'Tip: Store berries unwashed in breathable containers in the fridge (4°C), keep bananas and mangoes at room temperature until ripe, and refrigerate apples to stay crisp for up to 2 weeks!';
    } else if (lower.includes('delivery') || lower.includes('shipping') || lower.includes('coupon') || lower.includes('discount')) {
      reply =
        'We offer same-day & next-morning chilled delivery! Orders over $45 qualify for FREE delivery. Try coupon code FRESH15 for 15% off your order!';
    } else {
      // Search by keyword in product names/categories
      const words = lower.split(/\s+/).filter((w) => w.length > 2);
      if (words.length > 0) {
        const regex = new RegExp(words.join('|'), 'i');
        recommendedProducts = await Product.find({
          isPublished: true,
          $or: [{ name: regex }, { categoryName: regex }, { tags: regex }],
        })
          .limit(4)
          .lean();
      }
      if (recommendedProducts.length > 0) {
        reply = `I found these fresh FRUITORA selections matching "${message}":`;
      } else {
        recommendedProducts = await Product.find({ isPublished: true, isBestSeller: true }).limit(4).lean();
        reply =
          'Hello! I am FRUITORA Fresh Bot. Ask me about seasonal fruits, organic picks, smoothie ingredients, storage tips, or delivery offers. Meanwhile, here are our best sellers:';
      }
    }

    res.json({ success: true, reply, products: recommendedProducts });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
