const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Get user's cart
router.get('/', auth, async (req, res) => {
    try {
        console.log('Fetching cart for user:', req.user.userId);
        let cart = await Cart.findOne({ user: req.user.userId })
            .populate('items.product', 'name image price');

        console.log('Found cart:', cart ? 'Yes' : 'No');
        if (!cart) {
            cart = new Cart({ user: req.user.userId, items: [] });
            await cart.save();
            console.log('Created new cart for user');
        }

        res.json(cart);
    } catch (error) {
        console.error('Error in get cart:', error);
        res.status(500).json({ message: 'Error fetching cart', error: error.message });
    }
});

// Add item to cart
router.post('/add', auth, async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        console.log('Add to cart request:', {
            userId: req.user.userId,
            productId,
            quantity,
            userToken: req.header('x-auth-token')
        });

        // Validate quantity
        if (quantity < 1) {
            console.log('Invalid quantity:', quantity);
            return res.status(400).json({ message: 'Quantity must be at least 1' });
        }

        // Get product details
        const product = await Product.findById(productId);
        if (!product) {
            console.log('Product not found:', productId);
            return res.status(404).json({ message: 'Product not found' });
        }
        console.log('Product found:', {
            name: product.name,
            price: product.price,
            id: product._id
        });

        let cart = await Cart.findOne({ user: req.user.userId });
        console.log('Existing cart:', cart ? 'Found' : 'Not found');

        // Create new cart if doesn't exist
        if (!cart) {
            console.log('Creating new cart for user:', req.user.userId);
            cart = new Cart({ user: req.user.userId, items: [] });
        }

        // Check if product already in cart
        const existingItem = cart.items.find(item =>
            item.product.toString() === productId
        );

        if (existingItem) {
            console.log('Updating existing item:', {
                oldQuantity: existingItem.quantity,
                addQuantity: quantity,
                newQuantity: existingItem.quantity + quantity
            });
            existingItem.quantity += quantity;
            existingItem.subtotal = existingItem.price * existingItem.quantity;
        } else {
            console.log('Adding new item to cart:', {
                productId,
                name: product.name,
                quantity,
                price: product.price
            });
            cart.items.push({
                product: productId,
                name: product.name,
                quantity,
                price: product.price,
                subtotal: product.price * quantity
            });
        }

        cart.calculateTotal();
        console.log('Cart total calculated:', cart.total);

        await cart.save();
        console.log('Cart saved successfully');

        // Populate product details before sending response
        cart = await cart.populate('items.product', 'name image price');
        console.log('Cart populated with product details');

        res.json(cart);
    } catch (error) {
        console.error('Error in add to cart:', error);
        res.status(500).json({
            message: 'Error adding item to cart',
            error: error.message,
            stack: error.stack
        });
    }
});

// Update item quantity
router.put('/update/:productId', auth, async (req, res) => {
    try {
        const { quantity } = req.body;
        const { productId } = req.params;

        let cart = await Cart.findOne({ user: req.user.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        const itemIndex = cart.items.findIndex(item =>
            item.product.toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({ message: 'Item not found in cart' });
        }

        if (quantity <= 0) {
            // Remove item if quantity is 0 or negative
            cart.items.splice(itemIndex, 1);
        } else {
            cart.items[itemIndex].quantity = quantity;
            cart.items[itemIndex].subtotal = cart.items[itemIndex].price * quantity;
        }

        cart.calculateTotal();
        await cart.save();

        // Populate product details before sending response
        cart = await cart.populate('items.product', 'name image price');

        res.json(cart);
    } catch (error) {
        console.error('Error updating cart:', error);
        res.status(500).json({
            message: 'Error updating cart',
            error: error.message
        });
    }
});

// Remove item from cart
router.delete('/remove/:productId', auth, async (req, res) => {
    try {
        const { productId } = req.params;

        let cart = await Cart.findOne({ user: req.user.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = cart.items.filter(item =>
            item.product.toString() !== productId
        );

        cart.calculateTotal();
        await cart.save();

        // Populate product details before sending response
        cart = await cart.populate('items.product', 'name image price');

        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Error removing item from cart' });
    }
});

// Empty cart
router.delete('/empty', auth, async (req, res) => {
    try {
        let cart = await Cart.findOne({ user: req.user.userId });

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' });
        }

        cart.items = [];
        cart.total = 0;
        await cart.save();

        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: 'Error emptying cart' });
    }
});

module.exports = router; 