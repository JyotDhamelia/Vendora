import express, { Response } from 'express';
import mongoose from 'mongoose';
import auth, { AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { AddToCartSchema } from '@vendora/shared';
import Cart from '../models/Cart';
import Product from '../models/Product';

const router = express.Router();

router.get('/', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.userId;
    let cart = await Cart.findOne({ user: userId }).populate('items.product', 'name image price');

    if (!cart) {
      cart = new Cart({ user: userId, items: [] });
      await cart.save();
    }

    res.json(cart);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching cart';
    res.status(500).json({ message: 'Error fetching cart', error: msg });
  }
});

router.post(
  '/add',
  auth,
  validate(AddToCartSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const { productId, quantity } = req.body as { productId: string; quantity: number };

      const product = await Product.findById(productId);
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      let cart = await Cart.findOne({ user: userId });
      if (!cart) {
        cart = new Cart({ user: userId, items: [] });
      }

      const existingItem = cart.items.find((item) => item.product.toString() === productId);
      if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.subtotal = existingItem.price * existingItem.quantity;
      } else {
        cart.items.push({
          product: new mongoose.Types.ObjectId(productId),
          name: product.name,
          quantity,
          price: product.price,
          subtotal: product.price * quantity
        });
      }

      cart.calculateTotal();
      await cart.save();
      cart = await cart.populate('items.product', 'name image price');

      res.json(cart);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error adding item to cart';
      res.status(500).json({ message: 'Error adding item to cart', error: msg });
    }
  }
);

router.put('/update/:productId', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { quantity } = req.body as { quantity: number };
    const { productId } = req.params;

    let cart = await Cart.findOne({ user: req.user!.userId });
    if (!cart) {
      res.status(404).json({ message: 'Cart not found' });
      return;
    }

    const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
    if (itemIndex === -1) {
      res.status(404).json({ message: 'Item not found in cart' });
      return;
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
      cart.items[itemIndex].subtotal = cart.items[itemIndex].price * quantity;
    }

    cart.calculateTotal();
    await cart.save();
    cart = await cart.populate('items.product', 'name image price');

    res.json(cart);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error updating cart';
    res.status(500).json({ message: 'Error updating cart', error: msg });
  }
});

router.delete(
  '/remove/:productId',
  auth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { productId } = req.params;
      let cart = await Cart.findOne({ user: req.user!.userId });
      if (!cart) {
        res.status(404).json({ message: 'Cart not found' });
        return;
      }

      cart.items = cart.items.filter((item) => item.product.toString() !== productId);
      cart.calculateTotal();
      await cart.save();
      cart = await cart.populate('items.product', 'name image price');

      res.json(cart);
    } catch {
      res.status(500).json({ message: 'Error removing item from cart' });
    }
  }
);

router.delete('/empty', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ user: req.user!.userId });
    if (!cart) {
      res.status(404).json({ message: 'Cart not found' });
      return;
    }

    cart.items = [];
    cart.total = 0;
    await cart.save();

    res.json(cart);
  } catch {
    res.status(500).json({ message: 'Error emptying cart' });
  }
});

export default router;
