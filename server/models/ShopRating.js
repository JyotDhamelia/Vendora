const mongoose = require('mongoose');

const shopRatingSchema = new mongoose.Schema({
    shop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Shop',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    reviewText: {
        type: String,
        trim: true,
        maxlength: 500,
        default: ""
    },
    userName: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

// Each user can only rate a shop once
shopRatingSchema.index({ shop: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('ShopRating', shopRatingSchema); 