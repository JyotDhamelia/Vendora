const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for product image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, '../uploads/products');
        // Create directory if it doesn't exist
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only .png, .jpg and .jpeg format allowed!'));
    }
});

// Get all active products
router.get('/', async (req, res) => {
    try {
        console.log('Fetching products...');

        // Build query based on filters
        const query = { isActive: true };

        // Add category filter if provided
        if (req.query.category) {
            console.log(`Filtering by category ID: ${req.query.category}`);

            try {
                // First try to find the category by ID
                const categoryId = req.query.category;
                const Category = require('../models/Category');
                const category = await Category.findById(categoryId);

                if (category) {
                    console.log(`Found category: ${category.name}`);

                    // Get all products
                    const allProducts = await Product.find({ isActive: true })
                        .select('name description price image category stock isActive')
                        .lean();

                    // Filter products by category name (case insensitive)
                    const filteredProducts = allProducts.filter(product =>
                        product.category &&
                        product.category.toLowerCase() === category.name.toLowerCase()
                    );

                    console.log(`Found ${filteredProducts.length} products matching category "${category.name}"`);

                    // Return filtered products (may be empty array if no matches)
                    return res.json(filteredProducts);
                } else {
                    console.log('Category not found by ID');
                    return res.json([]);
                }
            } catch (categoryError) {
                console.error('Error finding category:', categoryError);
                return res.json([]);
            }
        }

        // If no category filter or error occurred, return all products
        const products = await Product.find(query)
            .select('name description price image category stock isActive')
            .lean();

        console.log(`Found ${products.length} products (no category filter)`);
        res.json(products);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
});

// Get product by ID
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('vendor', 'name')
            .populate('shop', 'name');

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ message: 'Error fetching product', error: error.message });
    }
});

// Create a new product
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        // Ensure user is authenticated and is a vendor
        if (!req.user || !req.user.userId) {
            // Delete uploaded file if user not authenticated
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(401).json({ message: 'Authentication required' });
        }

        // Find vendor's shop
        const shop = await Shop.findOne({ owner: req.user.userId });
        if (!shop) {
            // Delete uploaded file if no shop found
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(404).json({ message: 'You must create a shop before adding products' });
        }

        // Validate product data
        if (!req.body.name || !req.body.description || !req.body.price || !req.body.category || !req.body.stock) {
            // Delete uploaded file if validation fails
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Create new product
        const product = new Product({
            name: req.body.name,
            description: req.body.description,
            price: parseFloat(req.body.price),
            category: req.body.category,
            stock: parseInt(req.body.stock),
            image: req.file ? `/uploads/products/${req.file.filename}` : null,
            vendor: req.user.userId,
            shop: shop._id,
            isActive: true
        });

        // Save the product
        await product.save();
        res.status(201).json({ message: 'Product created successfully', product });
    } catch (error) {
        console.error('Error creating product:', error);
        // Delete uploaded file if error occurs
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ message: 'Error creating product', error: error.message });
    }
});

// Get products for a specific vendor
router.get('/vendor/products', auth, async (req, res) => {
    try {
        // Ensure user is authenticated and is a vendor
        if (!req.user || !req.user.userId) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        // Find vendor's products
        const products = await Product.find({ vendor: req.user.userId })
            .sort({ createdAt: -1 }) // Sort by newest first
            .lean();

        res.json(products);
    } catch (error) {
        console.error('Error fetching vendor products:', error);
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
});

// Get latest products (for homepage)
router.get('/latest/products', async (req, res) => {
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 6;

        const products = await Product.find({ isActive: true })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        res.json(products);
    } catch (error) {
        console.error('Error fetching latest products:', error);
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
});

// Toggle product status (active/inactive)
router.patch('/:id/toggle-status', auth, async (req, res) => {
    try {
        // Find the product
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if user is the vendor of this product
        if (product.vendor.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'You are not authorized to update this product' });
        }

        // Toggle the active status
        product.isActive = req.body.isActive !== undefined ? req.body.isActive : !product.isActive;

        // Save the updated product
        await product.save();

        res.json({ message: 'Product status updated successfully', product });
    } catch (error) {
        console.error('Error toggling product status:', error);
        res.status(500).json({ message: 'Error updating product status', error: error.message });
    }
});

// Delete a product
router.delete('/:id', auth, async (req, res) => {
    try {
        // Find the product
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if user is the vendor of this product
        if (product.vendor.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'You are not authorized to delete this product' });
        }

        // If the product has an image, delete it from the filesystem
        if (product.image && product.image.startsWith('/uploads/')) {
            const imagePath = path.join(__dirname, '..', product.image);
            try {
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            } catch (unlinkError) {
                console.error('Error deleting product image file:', unlinkError);
                // Continue with product deletion even if image deletion fails
            }
        }

        // Delete the product
        await Product.findByIdAndDelete(req.params.id);

        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ message: 'Error deleting product', error: error.message });
    }
});

module.exports = router; 