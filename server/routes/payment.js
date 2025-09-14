const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const auth = require('../middleware/auth');

// Create payment intent
router.post('/create-payment-intent', auth, async (req, res) => {
    try {
        const { cartId, amount } = req.body;
        
        // Validate the amount
        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Invalid amount' });
        }

        // Create a PaymentIntent with the order amount and currency
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency: 'usd',
            metadata: { cartId, userId: req.user.id }
        });

        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
    } catch (error) {
        console.error('Payment error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Webhook for Stripe events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            await handlePaymentSucceeded(paymentIntent);
            break;
        case 'payment_intent.payment_failed':
            const paymentFailed = event.data.object;
            await handlePaymentFailed(paymentFailed);
            break;
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

async function handlePaymentSucceeded(paymentIntent) {
    try {
        // Update order status to 'paid' or similar
        await Order.findOneAndUpdate(
            { paymentIntentId: paymentIntent.id },
            { 
                paymentStatus: 'completed',
                status: 'processing' 
            },
            { new: true }
        );

        // Here you might want to clear the user's cart
        // and send order confirmation email, etc.
    } catch (error) {
        console.error('Error handling payment success:', error);
    }
}

async function handlePaymentFailed(paymentIntent) {
    try {
        await Order.findOneAndUpdate(
            { paymentIntentId: paymentIntent.id },
            { 
                paymentStatus: 'failed',
                status: 'cancelled' 
            },
            { new: true }
        );
    } catch (error) {
        console.error('Error handling payment failure:', error);
    }
}

// Get payment methods
router.get('/payment-methods', auth, async (req, res) => {
    try {
        // This would typically fetch saved payment methods for the user
        // For now, we'll just return some dummy data
        res.json({
            methods: [
                { id: 'card_1', type: 'card', last4: '4242', brand: 'visa' },
                { id: 'card_2', type: 'card', last4: '5555', brand: 'mastercard' }
            ]
        });
    } catch (error) {
        console.error('Error fetching payment methods:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
