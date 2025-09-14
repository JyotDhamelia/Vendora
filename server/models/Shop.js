const mongoose = require('mongoose');

// Custom validator for social media URLs
const validateSocialMediaURL = function (url) {
    // Accept any non-empty string as valid
    return url && url.trim().length > 0;
};

const shopSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    shopName: {
        type: String,
        required: [true, 'Shop name is required'],
        trim: true,
        minlength: [3, 'Shop name must be at least 3 characters long']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters long']
    },
    businessAddress: {
        type: String,
        required: [true, 'Business address is required'],
        trim: true
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        match: [/^\d{10}$/, 'Phone number must be exactly 10 digits']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email']
    },
    profilePicture: {
        type: String,
        default: '/uploads/shops/default-shop.png'
    },
    socialMediaLinks: {
        type: [{
            platform: {
                type: String,
                required: true,
                enum: ['facebook', 'twitter', 'instagram', 'linkedin', 'Facebook', 'Twitter', 'Instagram', 'LinkedIn', ''],
                set: function (value) {
                    // Convert to lowercase for consistency
                    return value ? value.toLowerCase() : '';
                }
            },
            url: {
                type: String,
                default: ''
            }
        }],
        default: []  // Default to empty array if not provided
    },
    isActive: {
        type: Boolean,
        default: true
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalReviews: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Add index for better query performance
shopSchema.index({ owner: 1 });
shopSchema.index({ shopName: 'text', description: 'text' });

module.exports = mongoose.model('Shop', shopSchema); 