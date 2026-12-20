import { Router, Response } from 'express';
import { Wishlist } from '../models/Wishlist.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  let lists = await Wishlist.find({ user: req.user!._id }).populate(
    'products',
    'name slug images price originalPrice discountPercentage rating unit stock isOrganic variants'
  );
  if (lists.length === 0) {
    const def = await Wishlist.create({ user: req.user!._id, name: 'My Favorites', products: [] });
    lists = [def];
  }
  res.json({ success: true, wishlists: lists });
});

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { name, isPublic = false } = req.body;
  const list = await Wishlist.create({ user: req.user!._id, name: name || 'Shopping List', isPublic, products: [] });
  res.status(201).json({ success: true, wishlist: list });
});

router.post('/toggle', authenticate, async (req: AuthRequest, res: Response) => {
  const { productId, wishlistId } = req.body;
  let list = wishlistId
    ? await Wishlist.findOne({ _id: wishlistId, user: req.user!._id })
    : await Wishlist.findOne({ user: req.user!._id });

  if (!list) {
    list = await Wishlist.create({ user: req.user!._id, name: 'My Favorites', products: [] });
  }

  const exists = list.products.some((p) => String(p) === String(productId));
  if (exists) {
    list.products = list.products.filter((p) => String(p) !== String(productId));
  } else {
    list.products.push(productId);
  }
  await list.save();
  const populated = await Wishlist.find({ user: req.user!._id }).populate(
    'products',
    'name slug images price originalPrice discountPercentage rating unit stock isOrganic variants'
  );
  res.json({ success: true, added: !exists, wishlists: populated });
});

router.get('/shared/:shareToken', async (req, res: Response) => {
  const list = await Wishlist.findOne({ shareToken: req.params.shareToken }).populate(
    'products',
    'name slug images price originalPrice discountPercentage rating unit stock isOrganic'
  );
  if (!list) {
    res.status(404).json({ success: false, message: 'Shared wishlist not found' });
    return;
  }
  res.json({ success: true, wishlist: list });
});

router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  await Wishlist.findOneAndDelete({ _id: req.params.id, user: req.user!._id });
  const lists = await Wishlist.find({ user: req.user!._id }).populate(
    'products',
    'name slug images price originalPrice discountPercentage rating unit stock isOrganic variants'
  );
  res.json({ success: true, wishlists: lists });
});

export default router;
