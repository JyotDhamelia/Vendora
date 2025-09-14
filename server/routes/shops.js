const express = require('express');
const router = express.Router();
const Shop = require('../models/Shop');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = path.join(__dirname, '../uploads/shops');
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

// Validation functions
const validatePhoneNumber = (phone) => {
    return /^\d{10}$/.test(phone);
};

const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validateShopData = (data) => {
    const errors = [];

    if (!data.shopName) errors.push('Shop name is required');
    if (!data.description) errors.push('Description is required');
    if (!data.businessAddress) errors.push('Business address is required');

    // Check either phoneNumber or shopMobileNumber
    const phoneNumber = data.shopMobileNumber || data.phoneNumber;
    if (!phoneNumber) {
        errors.push('Phone number is required');
    } else if (!validatePhoneNumber(phoneNumber)) {
        errors.push('Phone number must be exactly 10 digits');
    }

    if (!data.email) {
        errors.push('Email is required');
    } else if (!validateEmail(data.email)) {
        errors.push('Invalid email format');
    }

    return errors;
};

// Create shop route
router.post('/', auth, upload.single('profilePicture'), async (req, res) => {
    try {
        console.log('Received shop creation request:', req.body);
        console.log('File:', req.file);
        console.log('User:', req.user);

        // Ensure the user is authenticated
        if (!req.user || !req.user.userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication failed. User not found.'
            });
        }

        // Validate shop data
        const validationErrors = validateShopData(req.body);
        if (validationErrors.length > 0) {
            // If there was a file uploaded, delete it since validation failed
            if (req.file) {
                try {
                    fs.unlinkSync(req.file.path);
                } catch (unlinkError) {
                    console.error('Error deleting file after validation failure:', unlinkError);
                }
            }
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors
            });
        }

        // Check if shop already exists for this user
        const existingShop = await Shop.findOne({ owner: req.user.userId });
        if (existingShop) {
            if (req.file) {
                try {
                    fs.unlinkSync(req.file.path);
                } catch (unlinkError) {
                    console.error('Error deleting file after duplicate shop check:', unlinkError);
                }
            }
            return res.status(400).json({
                success: false,
                message: 'You already have a shop. You cannot create multiple shops.'
            });
        }

        // Process social media links
        let socialMediaLinks = [];
        try {
            if (req.body.socialMediaLinks) {
                console.log('Raw socialMediaLinks:', req.body.socialMediaLinks);
                const parsedLinks = JSON.parse(req.body.socialMediaLinks);
                console.log('Parsed socialMediaLinks:', parsedLinks);

                // Only filter out entries with empty platforms
                socialMediaLinks = parsedLinks
                    .filter(link => {
                        const isValid = link.platform && link.platform.trim() !== '';
                        if (!isValid) {
                            console.log('Filtering out invalid link:', link);
                        }
                        return isValid;
                    })
                    .map(link => {
                        // Ensure platform is lowercase and URL is never undefined
                        const normalized = {
                            platform: link.platform.toLowerCase(),
                            url: link.url || ''
                        };
                        console.log('Normalized link:', normalized);
                        return normalized;
                    });

                console.log('Final socialMediaLinks:', socialMediaLinks);

                // Only update if we have valid data
                socialMediaLinks = socialMediaLinks.filter(link => link.platform && link.platform.trim() !== '');
            }
        } catch (parseError) {
            console.error('Error parsing socialMediaLinks:', parseError);
            console.error('Raw socialMediaLinks value:', req.body.socialMediaLinks);
        }

        // Create shop data object
        const shopData = {
            owner: req.user.userId,
            shopName: req.body.shopName,
            description: req.body.description,
            businessAddress: req.body.businessAddress,
            phoneNumber: req.body.shopMobileNumber || req.body.phoneNumber,
            email: req.body.email,
            profilePicture: req.file ? `/uploads/shops/${req.file.filename}` : undefined
        };

        // Only add social media links if array is not empty and all items have valid data
        if (socialMediaLinks.length > 0) {
            shopData.socialMediaLinks = socialMediaLinks;
        }

        // Create and save the shop
        const shop = new Shop(shopData);
        await shop.save();

        res.status(201).json({
            success: true,
            message: 'Shop created successfully',
            shop
        });

    } catch (error) {
        console.error('Error in shop creation:', error);
        // If there was a file uploaded, delete it since an error occurred
        if (req.file) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (unlinkError) {
                console.error('Error deleting file after server error:', unlinkError);
            }
        }
        res.status(500).json({
            success: false,
            message: 'Error creating shop',
            error: error.message
        });
    }
});

// Get vendor's shop
router.get('/my-shop', auth, async (req, res) => {
    try {
        // Make sure the user is a vendor
        if (req.user.role !== 'vendor') {
            return res.status(403).json({ message: 'Only vendors can access their shop' });
        }

        // Find the shop by owner ID
        const shop = await Shop.findOne({ owner: req.user.userId });

        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        res.json(shop);
    } catch (error) {
        console.error('Error fetching vendor shop:', error);
        res.status(500).json({ message: 'Error fetching shop', error: error.message });
    }
});

// Get shop by ID
router.get('/:id', async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);
        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }
        res.json(shop);
    } catch (error) {
        console.error('Error fetching shop:', error);
        res.status(500).json({ message: 'Error fetching shop', error: error.message });
    }
});

// Update shop details (only allowed for shop owner)
router.put('/:id', auth, upload.single('profilePicture'), async (req, res) => {
    try {
        // Find the shop
        const shop = await Shop.findById(req.params.id);

        if (!shop) {
            // Delete uploaded file if shop not found
            if (req.file) {
                try {
                    fs.unlinkSync(req.file.path);
                } catch (unlinkError) {
                    console.error('Error deleting file after shop not found:', unlinkError);
                }
            }
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Convert IDs to strings for reliable comparison
        const shopOwnerId = shop.owner.toString();
        const userIds = [
            req.user.userId.toString(),
            req.user.id?.toString(),
            req.user._id?.toString()
        ];

        // Check if any of the user IDs match the shop owner
        const isOwner = userIds.some(id => id === shopOwnerId);

        if (!isOwner) {
            console.log('UNAUTHORIZED: User is not shop owner');
            console.log('Shop owner:', shopOwnerId);
            console.log('User IDs:', userIds);

            // Delete uploaded file if user is not authorized
            if (req.file) {
                try {
                    fs.unlinkSync(req.file.path);
                } catch (unlinkError) {
                    console.error('Error deleting file after auth check:', unlinkError);
                }
            }
            return res.status(403).json({ message: 'You are not authorized to update this shop' });
        }

        console.log('AUTHORIZED: User is the shop owner');

        // Prepare update data
        const updateData = {
            shopName: req.body.shopName,
            description: req.body.description,
            businessAddress: req.body.businessAddress,
            phoneNumber: req.body.phoneNumber || req.body.shopMobileNumber,
            email: req.body.email
        };

        // Process social media links
        let socialMediaLinks = [];
        try {
            if (req.body.socialMediaLinks) {
                console.log('Raw socialMediaLinks:', req.body.socialMediaLinks);
                const parsedLinks = JSON.parse(req.body.socialMediaLinks);
                console.log('Parsed socialMediaLinks:', parsedLinks);

                // Only filter out entries with empty platforms
                socialMediaLinks = parsedLinks
                    .filter(link => {
                        const isValid = link.platform && link.platform.trim() !== '';
                        if (!isValid) {
                            console.log('Filtering out invalid link:', link);
                        }
                        return isValid;
                    })
                    .map(link => {
                        // Ensure platform is lowercase and URL is never undefined
                        const normalized = {
                            platform: link.platform.toLowerCase(),
                            url: link.url || ''
                        };
                        console.log('Normalized link:', normalized);
                        return normalized;
                    });

                console.log('Final socialMediaLinks:', socialMediaLinks);

                // Only update if we have valid data
                updateData.socialMediaLinks = socialMediaLinks;
            }
        } catch (parseError) {
            console.error('Error parsing socialMediaLinks:', parseError);
        }

        // Handle profile picture update
        if (req.file) {
            // If there's an existing profile picture that isn't the default, delete it
            if (shop.profilePicture && !shop.profilePicture.includes('default-shop.png')) {
                try {
                    const oldPicturePath = path.join(__dirname, '..', shop.profilePicture);
                    if (fs.existsSync(oldPicturePath)) {
                        fs.unlinkSync(oldPicturePath);
                    }
                } catch (unlinkError) {
                    console.error('Error deleting old profile picture:', unlinkError);
                }
            }

            // Add new profile picture path to update data
            updateData.profilePicture = `/uploads/shops/${req.file.filename}`;
        }

        // Update the shop
        const updatedShop = await Shop.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        res.json({ message: 'Shop updated successfully', shop: updatedShop });

    } catch (error) {
        console.error('Error updating shop:', error);

        // Delete uploaded file if there was an error
        if (req.file) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (unlinkError) {
                console.error('Error deleting file after update error:', unlinkError);
            }
        }

        res.status(500).json({ message: 'Error updating shop', error: error.message });
    }
});

// Get shop ratings (including user's own rating if authenticated)
router.get('/:id/ratings', auth, async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);
        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Check if the user has already rated this shop
        const ShopRating = require('../models/ShopRating');
        let userRating = await ShopRating.findOne({
            shop: req.params.id,
            user: req.user.userId
        });

        // Convert userRating to a regular object and format dates if exists
        let formattedUserRating = null;
        if (userRating) {
            formattedUserRating = userRating.toObject();
            if (formattedUserRating.createdAt) {
                formattedUserRating.createdAt = formattedUserRating.createdAt.toISOString();
            }
            if (formattedUserRating.updatedAt) {
                formattedUserRating.updatedAt = formattedUserRating.updatedAt.toISOString();
            }
        }

        // Get all reviews for this shop
        const reviews = await ShopRating.find({ shop: req.params.id })
            .sort('-createdAt')
            .limit(10)
            .select('rating reviewText userName createdAt updatedAt user');

        // Format reviews
        const formattedReviews = reviews.map(review => {
            const reviewObj = review.toObject();

            // Ensure dates are properly formatted ISO strings
            if (reviewObj.createdAt) {
                reviewObj.createdAt = reviewObj.createdAt.toISOString();
            }
            if (reviewObj.updatedAt) {
                reviewObj.updatedAt = reviewObj.updatedAt.toISOString();
            }

            return reviewObj;
        });

        res.json({
            averageRating: shop.rating,
            totalReviews: shop.totalReviews,
            userRating: formattedUserRating,
            reviews: formattedReviews
        });
    } catch (error) {
        console.error('Error fetching ratings:', error);
        res.status(500).json({ message: 'Error fetching ratings', error: error.message });
    }
});

// Get public reviews for a shop (no auth required)
router.get('/:id/reviews', async (req, res) => {
    try {
        const shop = await Shop.findById(req.params.id);
        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Get all reviews for this shop
        const ShopRating = require('../models/ShopRating');
        const reviews = await ShopRating.find({
            shop: req.params.id,
            reviewText: { $exists: true, $ne: "" }
        })
            .sort('-createdAt')
            .limit(10)
            .select('rating reviewText userName createdAt updatedAt user');

        // Format reviews to ensure proper date handling
        const formattedReviews = reviews.map(review => {
            const reviewObj = review.toObject();

            // Ensure dates are properly formatted ISO strings
            if (reviewObj.createdAt) {
                reviewObj.createdAt = reviewObj.createdAt.toISOString();
            }
            if (reviewObj.updatedAt) {
                reviewObj.updatedAt = reviewObj.updatedAt.toISOString();
            }

            return reviewObj;
        });

        res.json({
            averageRating: shop.rating,
            totalReviews: shop.totalReviews,
            reviews: formattedReviews
        });
    } catch (error) {
        console.error('Error fetching reviews:', error);
        res.status(500).json({ message: 'Error fetching reviews', error: error.message });
    }
});

// Rate a shop (only for authenticated users who are not the shop owner)
router.post('/:id/ratings', auth, async (req, res) => {
    try {
        console.log('Rating request received:', {
            body: req.body,
            userId: req.user ? req.user.userId : 'Not authenticated',
            shopId: req.params.id
        });

        const { rating, reviewText } = req.body;

        // Validate rating value
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        // Find the shop
        const shop = await Shop.findById(req.params.id);
        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Check if user is the shop owner
        if (shop.owner.toString() === req.user.userId) {
            return res.status(403).json({ message: 'Shop owners cannot rate their own shops' });
        }

        // Get user info to save with the rating
        const User = require('../models/User');
        const user = await User.findById(req.user.userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        console.log('User found:', { userId: user._id, name: user.name });

        // Get or create ShopRating model if it doesn't exist yet
        const ShopRating = require('../models/ShopRating');

        // Check if user has already rated this shop
        let userRating = await ShopRating.findOne({
            shop: req.params.id,
            user: req.user.userId
        });

        console.log('Existing rating:', userRating ? {
            id: userRating._id,
            rating: userRating.rating,
            hasReviewText: !!userRating.reviewText
        } : 'None');

        let oldRating = 0;
        if (userRating) {
            // Update existing rating
            oldRating = userRating.rating;
            userRating.rating = rating;

            // Always update review text when editing
            userRating.reviewText = reviewText !== undefined ? reviewText : "";

            // Ensure userName is always set to current user name (in case it changed)
            userRating.userName = user.name;

            // Force update timestamp
            userRating.updatedAt = Date.now();

            console.log('Updating existing rating:', {
                id: userRating._id,
                oldRating,
                newRating: rating,
                reviewText: userRating.reviewText,
                userName: userRating.userName
            });

            await userRating.save();
        } else {
            // Create new rating
            userRating = new ShopRating({
                shop: req.params.id,
                user: req.user.userId,
                rating,
                reviewText: reviewText || "",
                userName: user.name
            });

            console.log('Creating new rating:', {
                shop: req.params.id,
                user: req.user.userId,
                rating,
                userName: user.name
            });

            await userRating.save();

            // Increment total reviews
            shop.totalReviews += 1;
        }

        // Update shop average rating
        if (oldRating > 0) {
            // If updating an existing rating, adjust the total
            const totalRatingPoints = shop.rating * shop.totalReviews;
            const newTotal = totalRatingPoints - oldRating + rating;
            shop.rating = newTotal / shop.totalReviews;
        } else {
            // For a new rating
            const totalRatingPoints = shop.rating * (shop.totalReviews - 1) + rating;
            shop.rating = totalRatingPoints / shop.totalReviews;
        }

        console.log('Updating shop rating:', {
            shopId: shop._id,
            oldRating: shop.rating,
            newRating: rating,
            totalReviews: shop.totalReviews
        });

        await shop.save();

        console.log('Rating operation completed successfully');

        res.json({
            message: userRating.createdAt !== userRating.updatedAt ? 'Review updated successfully' : 'Rating submitted successfully',
            userRating,
            shopRating: shop.rating,
            totalReviews: shop.totalReviews
        });

    } catch (error) {
        console.error('Error submitting rating:', error);

        // Send more detailed error information
        const errorResponse = {
            message: 'Error submitting rating',
            error: error.message
        };

        if (error.name === 'ValidationError') {
            errorResponse.validationErrors = Object.values(error.errors).map(e => e.message);
            return res.status(400).json(errorResponse);
        }

        if (error.name === 'CastError') {
            errorResponse.message = 'Invalid ID format';
            return res.status(400).json(errorResponse);
        }

        res.status(500).json(errorResponse);
    }
});

// Get all shops (public endpoint)
router.get('/', async (req, res) => {
    try {
        const shops = await Shop.find({ isActive: true })
            .select('shopName description profilePicture rating totalReviews')
            .sort('-createdAt');

        res.json(shops);
    } catch (error) {
        console.error('Error fetching shops:', error);
        res.status(500).json({ message: 'Error fetching shops', error: error.message });
    }
});

// Delete shop (only allowed for shop owner)
router.delete('/:id', auth, async (req, res) => {
    try {
        // Find the shop
        const shop = await Shop.findById(req.params.id);

        if (!shop) {
            return res.status(404).json({ message: 'Shop not found' });
        }

        // Convert IDs to strings for reliable comparison
        const shopOwnerId = shop.owner.toString();
        const userIds = [
            req.user.userId.toString(),
            req.user.id?.toString(),
            req.user._id?.toString()
        ].filter(Boolean); // Filter out undefined or null values

        // Check if any of the user IDs match the shop owner
        const isOwner = userIds.some(id => id === shopOwnerId);

        if (!isOwner) {
            console.log('UNAUTHORIZED: User is not shop owner');
            console.log('Shop owner:', shopOwnerId);
            console.log('User IDs:', userIds);
            return res.status(403).json({ message: 'You are not authorized to delete this shop' });
        }

        console.log('AUTHORIZED: User is the shop owner, proceeding with deletion');

        // Get products associated with this shop to delete them
        const Product = require('../models/Product');
        const products = await Product.find({ shop: shop._id });

        // Delete all product images
        for (const product of products) {
            // Delete product images if they exist
            if (product.images && product.images.length > 0) {
                for (const imagePath of product.images) {
                    try {
                        const fullPath = path.join(__dirname, '..', imagePath);
                        if (fs.existsSync(fullPath)) {
                            fs.unlinkSync(fullPath);
                            console.log(`Deleted product image: ${fullPath}`);
                        }
                    } catch (unlinkError) {
                        console.error(`Error deleting product image: ${imagePath}`, unlinkError);
                    }
                }
            }
        }

        // Delete all products of this shop
        await Product.deleteMany({ shop: shop._id });
        console.log(`Deleted ${products.length} products associated with the shop`);

        // Delete shop profile picture if it exists
        if (shop.profilePicture && !shop.profilePicture.includes('default-shop.png')) {
            try {
                const profilePicturePath = path.join(__dirname, '..', shop.profilePicture);
                if (fs.existsSync(profilePicturePath)) {
                    fs.unlinkSync(profilePicturePath);
                    console.log(`Deleted shop profile picture: ${profilePicturePath}`);
                }
            } catch (unlinkError) {
                console.error(`Error deleting shop profile picture: ${shop.profilePicture}`, unlinkError);
            }
        }

        // Delete the shop
        await Shop.findByIdAndDelete(req.params.id);

        res.json({ message: 'Shop and all associated products have been deleted successfully' });
    } catch (error) {
        console.error('Error deleting shop:', error);
        res.status(500).json({ message: 'Error deleting shop', error: error.message });
    }
});

// Test auth endpoint - for debugging authentication issues
router.get('/test-auth', auth, async (req, res) => {
    try {
        console.log('Test auth endpoint called');
        console.log('User from token:', req.user);

        res.json({
            success: true,
            message: 'Authentication successful',
            user: req.user
        });
    } catch (error) {
        console.error('Error in test auth endpoint:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router; 