import { Router, Response } from 'express';
import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

async function getPopulatedCart(userId: string) {
  let cart = await Cart.findOne({ user: userId }).populate(
    'items.product savedForLater.product',
    'name slug images price originalPrice stock unit variants isOrganic'
  );
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [], savedForLater: [] });
  }
  return cart;
}

router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const cart = await getPopulatedCart(String(req.user!._id));
  res.json({ success: true, cart });
});

router.post('/items', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { productId, variantLabel = '500g', quantity = 1, customBasket } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    const variant = product.variants.find((v) => v.weightLabel === variantLabel) || product.variants[0];
    const unitPrice = customBasket?.totalPrice ? Number(customBasket.totalPrice) : variant ? variant.price : product.price;
    const availableStock = variant ? variant.stock : product.stock;

    if (availableStock < quantity) {
      res.status(400).json({ success: false, message: `Only ${availableStock} left in stock` });
      return;
    }

    let cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user!._id, items: [], savedForLater: [] });
    }

    const existingIdx = !customBasket
      ? cart.items.findIndex(
          (i) => String(i.product) === String(productId) && i.variantLabel === (variant?.weightLabel || variantLabel) && !i.customBasket
        )
      : -1;

    if (existingIdx > -1) {
      const nextQty = cart.items[existingIdx].quantity + Number(quantity);
      if (nextQty > availableStock) {
        res.status(400).json({ success: false, message: `Maximum available stock (${availableStock}) reached` });
        return;
      }
      cart.items[existingIdx].quantity = nextQty;
      cart.items[existingIdx].unitPrice = unitPrice;
    } else {
      cart.items.push({
        product: product._id,
        variantLabel: variant?.weightLabel || variantLabel,
        quantity: Number(quantity),
        unitPrice,
        customBasket,
      });
    }

    await cart.save();
    const populated = await getPopulatedCart(String(req.user!._id));
    res.json({ success: true, cart: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.patch('/items/:itemId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { quantity, variantLabel } = req.body;
    const cart = await Cart.findOne({ user: req.user!._id });
    if (!cart) {
      res.status(404).json({ success: false, message: 'Cart not found' });
      return;
    }

    const item = cart.items.find((i) => String((i as { _id?: unknown })._id) === req.params.itemId);
    if (!item) {
      res.status(404).json({ success: false, message: 'Cart item not found' });
      return;
    }

    const product = await Product.findById(item.product);
    if (product) {
      const targetLabel = variantLabel || item.variantLabel;
      const variant = product.variants.find((v) => v.weightLabel === targetLabel) || product.variants[0];
      const availableStock = variant ? variant.stock : product.stock;

      if (quantity !== undefined) {
        if (quantity <= 0) {
          cart.items = cart.items.filter((i) => String((i as { _id?: unknown })._id) !== req.params.itemId);
        } else if (quantity > availableStock) {
          res.status(400).json({ success: false, message: `Only ${availableStock} in stock` });
          return;
        } else {
          item.quantity = Number(quantity);
        }
      }
      if (variantLabel && variant) {
        item.variantLabel = variant.weightLabel;
        item.unitPrice = variant.price;
      }
    }

    await cart.save();
    const populated = await getPopulatedCart(String(req.user!._id));
    res.json({ success: true, cart: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.delete('/items/:itemId', authenticate, async (req: AuthRequest, res: Response) => {
  const cart = await Cart.findOne({ user: req.user!._id });
  if (cart) {
    cart.items = cart.items.filter((i) => String((i as { _id?: unknown })._id) !== req.params.itemId);
    await cart.save();
  }
  const populated = await getPopulatedCart(String(req.user!._id));
  res.json({ success: true, cart: populated });
});

router.post('/items/:itemId/save-for-later', authenticate, async (req: AuthRequest, res: Response) => {
  const cart = await Cart.findOne({ user: req.user!._id });
  if (cart) {
    const idx = cart.items.findIndex((i) => String((i as { _id?: unknown })._id) === req.params.itemId);
    if (idx > -1) {
      const [item] = cart.items.splice(idx, 1);
      cart.savedForLater.push(item);
      await cart.save();
    }
  }
  const populated = await getPopulatedCart(String(req.user!._id));
  res.json({ success: true, cart: populated });
});

router.post('/saved/:itemId/move-to-cart', authenticate, async (req: AuthRequest, res: Response) => {
  const cart = await Cart.findOne({ user: req.user!._id });
  if (cart) {
    const idx = cart.savedForLater.findIndex((i) => String((i as { _id?: unknown })._id) === req.params.itemId);
    if (idx > -1) {
      const [item] = cart.savedForLater.splice(idx, 1);
      cart.items.push(item);
      await cart.save();
    }
  }
  const populated = await getPopulatedCart(String(req.user!._id));
  res.json({ success: true, cart: populated });
});

router.delete('/', authenticate, async (req: AuthRequest, res: Response) => {
  await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [], couponCode: undefined });
  const populated = await getPopulatedCart(String(req.user!._id));
  res.json({ success: true, cart: populated });
});

export default router;
