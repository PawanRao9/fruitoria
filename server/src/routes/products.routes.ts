import { Router, Request, Response } from 'express';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { optionalAuth, authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      q,
      category,
      organic,
      seasonal,
      imported,
      featured,
      bestSeller,
      newArrival,
      origin,
      taste,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      hasDiscount,
      sort = 'popular',
      page = '1',
      limit = '24',
    } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = { isPublished: true };

    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { categoryName: regex },
        { origin: regex },
        { tags: regex },
        { tasteProfile: regex },
        { 'nutrition.vitamins': regex },
      ];
    }
    if (category && category !== 'all') {
      filter.categoryName = new RegExp(`^${category}$`, 'i');
    }
    if (organic === 'true') filter.isOrganic = true;
    if (organic === 'false') filter.isOrganic = false;
    if (seasonal === 'true') filter.isSeasonal = true;
    if (imported === 'true') filter.isImported = true;
    if (featured === 'true') filter.isFeatured = true;
    if (bestSeller === 'true') filter.isBestSeller = true;
    if (newArrival === 'true') filter.isNewArrival = true;
    if (origin) filter.origin = new RegExp(origin, 'i');
    if (taste) filter.tasteProfile = new RegExp(taste, 'i');
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (hasDiscount === 'true') filter.discountPercentage = { $gt: 0 };
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) (filter.price as Record<string, number>).$gte = Number(minPrice);
      if (maxPrice) (filter.price as Record<string, number>).$lte = Number(maxPrice);
    }

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      popular: { soldCount: -1, rating: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
      rating: { rating: -1, reviewCount: -1 },
      discount: { discountPercentage: -1 },
    };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(60, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortMap[sort] || sortMap.popular)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/suggestions', async (req: Request, res: Response) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      const trending = await Product.find({ isPublished: true })
        .sort({ soldCount: -1 })
        .limit(6)
        .select('name slug categoryName price images')
        .lean();
      res.json({ success: true, suggestions: trending });
      return;
    }
    const regex = new RegExp(q, 'i');
    const suggestions = await Product.find({
      isPublished: true,
      $or: [{ name: regex }, { categoryName: regex }, { tags: regex }, { tasteProfile: regex }],
    })
      .limit(8)
      .select('name slug categoryName price images isOrganic')
      .lean();
    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/filters/meta', async (_req: Request, res: Response) => {
  try {
    const [origins, tastes, categories] = await Promise.all([
      Product.distinct('origin', { isPublished: true }),
      Product.distinct('tasteProfile', { isPublished: true }),
      Product.distinct('categoryName', { isPublished: true }),
    ]);
    res.json({ success: true, origins, tastes, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/:slugOrId', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const slugOrId = String(req.params.slugOrId);
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(slugOrId);
    const product = await Product.findOne(isObjectId ? { _id: slugOrId } : { slug: slugOrId })
      .populate('relatedProducts', 'name slug price originalPrice discountPercentage images rating unit isOrganic variants')
      .populate('frequentlyBoughtTogether', 'name slug price originalPrice discountPercentage images rating unit variants');

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { recentlyViewed: product._id },
      });
      await User.findByIdAndUpdate(req.user._id, {
        $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 10 } },
      });
    }

    const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(20).lean();

    // Fallback related products if none explicitly linked
    let related = product.relatedProducts;
    if (!related || related.length === 0) {
      related = await Product.find({
        _id: { $ne: product._id },
        isPublished: true,
        $or: [{ categoryName: product.categoryName }, { isBestSeller: true }],
      })
        .limit(4)
        .lean() as unknown as typeof product.relatedProducts;
    }

    res.json({ success: true, product, reviews, related });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.post('/:id/reviews', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { rating, title, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    const review = await Review.create({
      product: product._id,
      user: req.user!._id,
      userName: req.user!.fullName,
      rating: Number(rating) || 5,
      title: title || 'Fresh & Delicious',
      comment,
      isVerifiedPurchase: true,
    });

    const stats = await Review.aggregate([
      { $match: { product: product._id } },
      { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      product.rating = Number(stats[0].avg.toFixed(1));
      product.reviewCount = stats[0].count;
      await product.save();
    }

    res.status(201).json({ success: true, review });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
