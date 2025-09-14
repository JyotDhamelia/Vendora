const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const Category = require('../models/Category');

// @route   GET /api/search
// @desc    Search products, shops, and categories
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { q, type, category, minPrice, maxPrice, sortBy, page = 1, limit = 10 } = req.query;
        const query = {};
        const skip = (page - 1) * limit;

        // Text search query
        if (q) {
            query.$or = [
                { name: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { 'category.name': { $regex: q, $options: 'i' } }
            ];
        }

        // Filter by category
        if (category) {
            const categoryDoc = await Category.findOne({ name: { $regex: new RegExp(`^${category}$`, 'i') } });
            if (categoryDoc) {
                query.category = categoryDoc._id;
            }
        }

        // Price range filter
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Sort options
        let sort = {};
        switch (sortBy) {
            case 'price_asc':
                sort = { price: 1 };
                break;
            case 'price_desc':
                sort = { price: -1 };
                break;
            case 'newest':
                sort = { createdAt: -1 };
                break;
            case 'popular':
                // You might want to implement a popularity score
                sort = { rating: -1 };
                break;
            default:
                sort = { createdAt: -1 };
        }

        // Execute search based on type
        let results = [];
        let total = 0;

        switch (type) {
            case 'products':
                [results, total] = await Promise.all([
                    Product.find(query)
                        .populate('category', 'name')
                        .populate('shop', 'name')
                        .sort(sort)
                        .skip(skip)
                        .limit(Number(limit)),
                    Product.countDocuments(query)
                ]);
                break;

            case 'shops':
                const shopQuery = q ? { name: { $regex: q, $options: 'i' } } : {};
                [results, total] = await Promise.all([
                    Shop.find(shopQuery)
                        .sort({ name: 1 })
                        .skip(skip)
                        .limit(Number(limit)),
                    Shop.countDocuments(shopQuery)
                ]);
                break;

            case 'categories':
                const categoryQuery = q ? { name: { $regex: q, $options: 'i' } } : {};
                [results, total] = await Promise.all([
                    Category.find(categoryQuery)
                        .sort({ name: 1 })
                        .skip(skip)
                        .limit(Number(limit)),
                    Category.countDocuments(categoryQuery)
                ]);
                break;

            default:
                // Search across all types
                const [products, shops, categories] = await Promise.all([
                    Product.find(query)
                        .populate('category', 'name')
                        .populate('shop', 'name')
                        .sort(sort)
                        .limit(5),
                    Shop.find(q ? { name: { $regex: q, $options: 'i' } } : {})
                        .sort({ name: 1 })
                        .limit(5),
                    Category.find(q ? { name: { $regex: q, $options: 'i' } } : {})
                        .sort({ name: 1 })
                        .limit(5)
                ]);

                return res.json({
                    products,
                    shops,
                    categories
                });
        }

        res.json({
            results,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            limit: Number(limit)
        });

    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   GET /api/search/suggestions
// @desc    Get search suggestions
// @access  Public
router.get('/suggestions', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.json([]);

        const [products, shops, categories] = await Promise.all([
            Product.find({
                $or: [
                    { name: { $regex: q, $options: 'i' } },
                    { description: { $regex: q, $options: 'i' } }
                ]
            })
                .select('name image')
                .limit(5),
            Shop.find({ name: { $regex: q, $options: 'i' } })
                .select('name logo')
                .limit(5),
            Category.find({ name: { $regex: q, $options: 'i' } })
                .select('name')
                .limit(5)
        ]);

        res.json({
            products,
            shops,
            categories
        });
    } catch (error) {
        console.error('Suggestion error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
