import express, { Request, Response } from 'express';
import Order from '../models/Order';
import Cart from '../models/Cart';
import auth, { AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { CreatePaymentOrderSchema, VerifyPaymentSchema } from '@vendora/shared';
import { getRazorpayClient, isSignatureValid } from '../services/razorpayService';

const router = express.Router();

router.post(
  '/create-order',
  auth,
  validate(CreatePaymentOrderSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { amount, currency, orderId } = req.body as {
        amount: number;
        currency: string;
        orderId?: string;
      };

      const razorpay = getRazorpayClient();
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(amount * 100),
        currency,
        receipt: orderId ? `order_${orderId}` : `rcpt_${Date.now()}`,
        notes: {
          userId: req.user!.id,
          ...(orderId ? { orderId: String(orderId) } : {})
        }
      });

      if (orderId) {
        await Order.findOneAndUpdate(
          { _id: orderId, user: req.user!.id },
          { razorpayOrderId: razorpayOrder.id }
        );
      }

      res.json({
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID
      });
    } catch (error: unknown) {
      console.error('Razorpay order creation error:', error);
      const msg = error instanceof Error ? error.message : 'Failed to create payment order';
      res.status(500).json({ error: msg });
    }
  }
);

router.post(
  '/verify',
  auth,
  validate(VerifyPaymentSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body as {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
        orderId?: string;
      };

      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret) {
        res.status(500).json({ error: 'RAZORPAY_KEY_SECRET is not configured' });
        return;
      }

      const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
      const valid = isSignatureValid(payload, razorpay_signature, keySecret);

      const orderQuery = orderId
        ? { _id: orderId, user: req.user!.id }
        : { razorpayOrderId: razorpay_order_id, user: req.user!.id };

      if (!valid) {
        await Order.findOneAndUpdate(orderQuery, {
          paymentStatus: 'failed',
          status: 'cancelled'
        });
        res.status(400).json({ error: 'Invalid payment signature' });
        return;
      }

      const updatedOrder = await Order.findOneAndUpdate(
        orderQuery,
        {
          paymentStatus: 'completed',
          status: 'processing',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id
        },
        { new: true }
      );

      await Cart.findOneAndUpdate({ user: req.user!.id }, { items: [] });

      res.json({
        success: true,
        order: updatedOrder
      });
    } catch (error) {
      console.error('Payment verification error:', error);
      res.status(500).json({ error: 'Failed to verify payment' });
    }
  }
);

router.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  async (req: Request, res: Response): Promise<void> => {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      res.status(503).json({ error: 'Razorpay webhook secret is not configured' });
      return;
    }

    const signature = req.header('x-razorpay-signature');
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body.toString('utf8')
      : JSON.stringify(req.body);

    if (!isSignatureValid(rawBody, signature, webhookSecret)) {
      res.status(400).send('Webhook Error: Invalid signature');
      return;
    }

    let event: {
      event?: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
    };
    try {
      event = JSON.parse(rawBody);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON';
      res.status(400).send(`Webhook Error: ${msg}`);
      return;
    }

    const paymentEntity = event.payload?.payment?.entity;
    if (paymentEntity?.order_id) {
      if (event.event === 'payment.captured') {
        await Order.findOneAndUpdate(
          { razorpayOrderId: paymentEntity.order_id },
          {
            paymentStatus: 'completed',
            status: 'processing',
            razorpayPaymentId: paymentEntity.id
          }
        );
      } else if (event.event === 'payment.failed') {
        await Order.findOneAndUpdate(
          { razorpayOrderId: paymentEntity.order_id },
          {
            paymentStatus: 'failed',
            status: 'cancelled'
          }
        );
      }
    }

    res.json({ received: true });
  }
);

router.get('/payment-methods', auth, async (_req: AuthRequest, res: Response): Promise<void> => {
  res.json({
    methods: [
      { id: 'razorpay', type: 'razorpay', label: 'Razorpay (UPI, Cards, NetBanking, Wallets)' },
      { id: 'cod', type: 'cod', label: 'Cash on Delivery' }
    ]
  });
});

export default router;
