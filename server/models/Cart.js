const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    subtotal: {
        type: Number,
        required: true,
        default: function () {
            return this.price * this.quantity;
        }
    }
});

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [cartItemSchema],
    total: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Method to calculate total and subtotals
cartSchema.methods.calculateTotal = function () {
    this.items.forEach(item => {
        item.subtotal = item.price * item.quantity;
    });

    this.total = this.items.reduce((sum, item) => sum + item.subtotal, 0);
    return this.total;
};

// Pre-save middleware to ensure total is calculated
cartSchema.pre('save', function (next) {
    this.calculateTotal();
    next();
});

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart; 