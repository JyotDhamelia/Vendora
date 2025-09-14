const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const User = require('../models/User');
const Shop = require('../models/Shop');

dotenv.config();

const sampleProducts = [
    {
        name: "Premium Leather Watch",
        description: "Elegant timepiece with genuine leather strap",
        price: 24999,
        image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80",
        category: "Watches",
        stock: 15,
        isActive: true
    },
    {
        name: "Wireless Noise-Canceling Headphones",
        description: "Premium sound quality with active noise cancellation",
        price: 16999,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80",
        category: "Electronics",
        stock: 25,
        isActive: true
    },
    {
        name: "Modern Table Lamp",
        description: "Minimalist design with ambient lighting",
        price: 7499,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80",
        category: "Home & Living",
        stock: 20,
        isActive: true
    },
    {
        name: "Organic Skincare Set",
        description: "Natural ingredients for radiant skin",
        price: 6599,
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80",
        category: "Beauty",
        stock: 30,
        isActive: true
    },
    {
        name: "Designer Sunglasses",
        description: "UV protection with stylish frames",
        price: 12999,
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80",
        category: "Fashion",
        stock: 18,
        isActive: true
    },
    {
        name: "Smart Fitness Watch",
        description: "Track your health and activities",
        price: 11999,
        image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&q=80",
        category: "Electronics",
        stock: 22,
        isActive: true
    }
];

const seedProducts = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find or create a vendor user
        let vendor = await User.findOne({ email: 'vendor@example.com' });
        if (!vendor) {
            vendor = await User.create({
                name: 'Sample Vendor',
                email: 'vendor@example.com',
                password: 'password123',
                role: 'vendor'
            });
            console.log('Created vendor user');
        }

        // Find or create a shop
        let shop = await Shop.findOne({ shopName: 'Sample Shop' });
        if (!shop) {
            shop = await Shop.create({
                owner: vendor._id,
                shopName: 'Sample Shop',
                description: 'A sample shop for testing products',
                businessAddress: '123 Sample Street, Sample City, SC 12345',
                phoneNumber: '5551234567',
                email: 'shop@example.com',
                profilePicture: '/uploads/shops/default-shop.png',
                isActive: true
            });
            console.log('Created shop');
        }

        // Clear existing products
        await Product.deleteMany({});
        console.log('Cleared existing products');

        // Add sample products
        const products = await Promise.all(
            sampleProducts.map(product =>
                Product.create({
                    ...product,
                    vendor: vendor._id,
                    shop: shop._id
                })
            )
        );

        console.log(`Added ${products.length} products to the database`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding products:', error);
        process.exit(1);
    }
};

seedProducts(); 