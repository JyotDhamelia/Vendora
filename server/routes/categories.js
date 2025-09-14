const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json(categories);
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private/Admin
router.post('/', [auth, admin], async (req, res) => {
    try {
        const { name, description, image } = req.body;

        // Check if category already exists
        let category = await Category.findOne({ name });
        if (category) {
            return res.status(400).json({ error: 'Category already exists' });
        }

        // Create new category
        category = new Category({
            name,
            description: description || '',
            image: image || ''
        });

        await category.save();
        res.status(201).json(category);
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private/Admin
router.put('/:id', [auth, admin], async (req, res) => {
    try {
        const { name, description, image } = req.body;

        let category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Check if name is being updated and if it already exists
        if (name && name !== category.name) {
            const categoryExists = await Category.findOne({ name });
            if (categoryExists) {
                return res.status(400).json({ error: 'Category with this name already exists' });
            }
            category.name = name;
        }

        if (description !== undefined) category.description = description;
        if (image !== undefined) category.image = image;

        await category.save();
        res.json(category);
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   DELETE /api/categories/:id
// @desc    Delete a category
// @access  Private/Admin
router.delete('/:id', [auth, admin], async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Optional: Check if there are products in this category before deleting
        // const products = await Product.find({ category: req.params.id });
        // if (products.length > 0) {
        //     return res.status(400).json({ 
        //         error: 'Please remove all products from this category before deleting it' 
        //     });
        // }

        await category.remove();
        res.json({ message: 'Category removed' });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   GET /api/categories/:id/products
// @desc    Get all products in a category
// @access  Public
router.get('/:id/products', async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        const products = await Product.find({ category: req.params.id })
            .populate('shop', 'name')
            .sort({ createdAt: -1 });
            
        res.json(products);
    } catch (error) {
        console.error('Error fetching category products:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
