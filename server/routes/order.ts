import express, { Response } from 'express';
import auth, { AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { CreateOrderSchema, UpdateOrderStatusSchema } from '@vendora/shared';
import Order from '../models/Order';
import Cart from '../models/Cart';
import { requireRole } from '../middleware/role';
import { getVendorOrders } from '../services/vendorAnalyticsService';

const router = express.Router();

router.post(
  '/',
  auth,
  validate(CreateOrderSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { items, shippingAddress, paymentMethod, totalAmount } = req.body;

      const order = new Order({
        user: req.user!.id,
        items,
        shippingAddress,
        paymentMethod,
        totalAmount,
        status: 'pending',
        paymentStatus: 'pending'
      });

      const savedOrder = await order.save();

      await Cart.findOneAndUpdate({ user: req.user!.id }, { items: [] }, { new: true });

      res.status(201).json(savedOrder);
    } catch (error) {
      console.error('Error creating order:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

router.get('/', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find({ user: req.user!.id })
      .sort({ createdAt: -1 })
      .populate('items.product', 'name price');

    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get(
  '/vendor',
  auth,
  requireRole('vendor'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const orders = await getVendorOrders(req.user!.userId);
      res.json(orders);
    } catch (error) {
      console.error('Error fetching vendor orders:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

router.get('/:id', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user!.id
    }).populate('items.product', 'name price');

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put(
  '/:id/status',
  auth,
  validate(UpdateOrderStatusSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { status } = req.body as { status: string };

      const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });

      if (!order) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      res.json(order);
    } catch (error) {
      console.error('Error updating order status:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

router.put('/:id/cancel', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user!.id,
      status: { $in: ['pending', 'processing'] }
    });

    if (!order) {
      res.status(400).json({ error: 'Order cannot be cancelled' });
      return;
    }

    order.status = 'cancelled';
    await order.save();
    res.json(order);
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
