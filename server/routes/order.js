const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Order = require('../models/Order');
const Cart = require('../models/Cart');

// Create a new order
router.post('/', auth, async (req, res) => {
    try {
        const { items, shippingAddress, paymentMethod, totalAmount } = req.body;
        
        // Validate required fields
        if (!items || !items.length || !shippingAddress || !paymentMethod || !totalAmount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Create new order
        const order = new Order({
            user: req.user.id,
            items,
            shippingAddress,
            paymentMethod,
            totalAmount,
            status: 'pending', // Initial status
            paymentStatus: 'pending'
        });

        const savedOrder = await order.save();
        
        // Clear user's cart after successful order
        await Cart.findOneAndUpdate(
            { user: req.user.id },
            { items: [] },
            { new: true }
        );

        res.status(201).json(savedOrder);
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get all orders for a user
router.get('/', auth, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .populate('items.product', 'name price');
        
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get order by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id
        }).populate('items.product', 'name price');

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json(order);
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Update order status (admin only)
router.put('/:id/status', auth, async (req, res) => {
    try {
        // Check if user is admin (you'll need to implement this check)
        // if (!req.user.isAdmin) {
        //     return res.status(403).json({ error: 'Not authorized' });
        // }

        const { status } = req.body;
        
        if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json(order);
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Cancel order
router.put('/:id/cancel', auth, async (req, res) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user.id,
            status: { $in: ['pending', 'processing'] } // Only allow cancelling if order is in these statuses
        });

        if (!order) {
            return res.status(400).json({ error: 'Order cannot be cancelled' });
        }

        order.status = 'cancelled';
        await order.save();

        res.json(order);
    } catch (error) {
        console.error('Error cancelling order:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
