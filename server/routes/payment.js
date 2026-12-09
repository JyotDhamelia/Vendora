const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const auth = require('../middleware/auth');

function getRazorpayClient() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        throw new Error('Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured');
    }

    return new Razorpay({
        key_id: keyId,
        key_secret: keySecret
    });
}

function isSignatureValid(payload, signature, secret) {
    if (!signature || !secret) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(signature, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

// Create Razorpay order
router.post('/create-order', auth, async (req, res) => {
    try {
        const { amount, currency = 'INR', orderId } = req.body;
        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ error: 'Invalid amount' });
        }

        const razorpay = getRazorpayClient();
        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(numericAmount * 100), // Convert to paise
            currency,
            receipt: orderId ? `order_${orderId}` : `rcpt_${Date.now()}`,
            notes: {
                userId: req.user.id,
                ...(orderId ? { orderId: String(orderId) } : {})
            }
        });

        if (orderId) {
            await Order.findOneAndUpdate(
                { _id: orderId, user: req.user.id },
                { razorpayOrderId: razorpayOrder.id }
            );
        }

        res.json({
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        console.error('Razorpay order creation error:', error);
        res.status(500).json({ error: error.message || 'Failed to create payment order' });
    }
});

// Verify Razorpay payment signature
router.post('/verify', auth, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            orderId
        } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ error: 'Missing payment verification details' });
        }

        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (!keySecret) {
            return res.status(500).json({ error: 'RAZORPAY_KEY_SECRET is not configured' });
        }

        const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
        const valid = isSignatureValid(payload, razorpay_signature, keySecret);

        const orderQuery = orderId
            ? { _id: orderId, user: req.user.id }
            : { razorpayOrderId: razorpay_order_id, user: req.user.id };

        if (!valid) {
            await Order.findOneAndUpdate(orderQuery, {
                paymentStatus: 'failed',
                status: 'cancelled'
            });
            return res.status(400).json({ error: 'Invalid payment signature' });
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

        await Cart.findOneAndUpdate(
            { user: req.user.id },
            { items: [] }
        );

        res.json({
            success: true,
            order: updatedOrder
        });
    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ error: 'Failed to verify payment' });
    }
});

// Optional webhook for Razorpay events (only active if RAZORPAY_WEBHOOK_SECRET is set)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
        return res.status(503).json({ error: 'Razorpay webhook secret is not configured' });
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);

    if (!isSignatureValid(rawBody, signature, webhookSecret)) {
        return res.status(400).send('Webhook Error: Invalid signature');
    }

    let event;
    try {
        event = JSON.parse(rawBody);
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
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
});

// Get supported payment methods
router.get('/payment-methods', auth, async (req, res) => {
    res.json({
        methods: [
            { id: 'razorpay', type: 'razorpay', label: 'Razorpay (UPI, Cards, NetBanking, Wallets)' },
            { id: 'cod', type: 'cod', label: 'Cash on Delivery' }
        ]
    });
});

module.exports = router;
