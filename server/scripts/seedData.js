const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Banner = require('../models/Banner');
const User = require('../models/User');
const Shop = require('../models/Shop');
require('dotenv').config();

const products = [
    // Electronics
    {
        name: "Smartphone X",
        description: "Latest smartphone with advanced features",
        price: 999.99,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80",
        stock: 10,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Wireless Headphones",
        description: "Noise-cancelling over-ear headphones",
        price: 199.99,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=500&q=80",
        stock: 25,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "4K LED TV",
        description: "Ultra HD Smart TV with vibrant colors",
        price: 599.99,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80",
        stock: 8,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Fashion
    {
        name: "Designer Watch",
        description: "Elegant designer watch",
        price: 299.99,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80",
        stock: 15,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Leather Jacket",
        description: "Classic black leather jacket",
        price: 149.99,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=500&q=80",
        stock: 12,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Sneakers",
        description: "Comfortable and stylish sneakers",
        price: 89.99,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=500&q=80",
        stock: 30,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Home & Kitchen
    {
        name: "Blender Pro",
        description: "High-speed kitchen blender",
        price: 59.99,
        category: "Home & Kitchen",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80",
        stock: 20,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Nonstick Cookware Set",
        description: "10-piece nonstick cookware set",
        price: 129.99,
        category: "Home & Kitchen",
        image: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=500&q=80",
        stock: 18,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Coffee Maker",
        description: "Automatic drip coffee maker",
        price: 49.99,
        category: "Home & Kitchen",
        image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=500&q=80",
        stock: 22,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Books
    {
        name: "The Great Adventure",
        description: "A thrilling adventure novel",
        price: 19.99,
        category: "Books",
        image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80",
        stock: 40,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Cookbook Deluxe",
        description: "Delicious recipes from around the world",
        price: 24.99,
        category: "Books",
        image: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=500&q=80",
        stock: 35,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Science for Kids",
        description: "Fun science experiments for children",
        price: 14.99,
        category: "Books",
        image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=500&q=80",
        stock: 28,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Sports
    {
        name: "Football",
        description: "Official size and weight football",
        price: 29.99,
        category: "Sports",
        image: "https://images.unsplash.com/photo-1505843279827-4b2b0c44b6c5?auto=format&fit=crop&w=500&q=80",
        stock: 50,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Tennis Racket",
        description: "Lightweight graphite tennis racket",
        price: 79.99,
        category: "Sports",
        image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=500&q=80",
        stock: 16,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Yoga Mat",
        description: "Eco-friendly non-slip yoga mat",
        price: 39.99,
        category: "Sports",
        image: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=500&q=80",
        stock: 25,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Toys
    {
        name: "Building Blocks Set",
        description: "Creative building blocks for kids",
        price: 34.99,
        category: "Toys",
        image: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=500&q=80",
        stock: 60,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Remote Control Car",
        description: "High-speed remote control car",
        price: 59.99,
        category: "Toys",
        image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=500&q=80",
        stock: 22,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Dollhouse",
        description: "Wooden dollhouse with furniture",
        price: 89.99,
        category: "Toys",
        image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80",
        stock: 14,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Beauty
    {
        name: "Facial Cleanser",
        description: "Gentle foaming facial cleanser",
        price: 24.99,
        category: "Beauty",
        image: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=500&q=80",
        stock: 32,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Lipstick Set",
        description: "Matte lipstick set with 5 colors",
        price: 29.99,
        category: "Beauty",
        image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=500&q=80",
        stock: 20,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Hair Dryer",
        description: "Professional ionic hair dryer",
        price: 49.99,
        category: "Beauty",
        image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=500&q=80",
        stock: 18,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Automotive
    {
        name: "Car Vacuum Cleaner",
        description: "Portable vacuum cleaner for cars",
        price: 39.99,
        category: "Automotive",
        image: "https://images.unsplash.com/photo-1505843279827-4b2b0c44b6c5?auto=format&fit=crop&w=500&q=80",
        stock: 17,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Car Phone Mount",
        description: "Universal phone mount for cars",
        price: 14.99,
        category: "Automotive",
        image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=500&q=80",
        stock: 40,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "LED Headlights",
        description: "Bright LED headlights for cars",
        price: 59.99,
        category: "Automotive",
        image: "https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=500&q=80",
        stock: 12,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Grocery
    {
        name: "Organic Almonds",
        description: "Raw organic almonds, 1kg pack",
        price: 15.99,
        category: "Grocery",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80",
        stock: 50,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Green Tea Bags",
        description: "100% natural green tea, 100 bags",
        price: 9.99,
        category: "Grocery",
        image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=500&q=80",
        stock: 60,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Honey Jar",
        description: "Pure organic honey, 500g",
        price: 7.99,
        category: "Grocery",
        image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80",
        stock: 35,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    // Health
    {
        name: "Vitamin C Tablets",
        description: "Immunity booster, 100 tablets",
        price: 12.99,
        category: "Health",
        image: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=500&q=80",
        stock: 45,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Protein Powder",
        description: "Whey protein, 1kg pack",
        price: 29.99,
        category: "Health",
        image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=500&q=80",
        stock: 20,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    },
    {
        name: "Digital Thermometer",
        description: "Fast and accurate thermometer",
        price: 8.99,
        category: "Health",
        image: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=500&q=80",
        stock: 30,
        vendor: "67e432aa9fce694e528cba30",
        shop: "67e432aa9fce694e528cba32",
        isActive: true
    }
];

const categories = [
    {
        name: "Electronics",
        image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=500&q=80",
        description: "Latest electronic gadgets and devices",
        isActive: true
    },
    {
        name: "Fashion",
        image: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=500&q=80",
        description: "Trendy clothing and accessories",
        isActive: true
    },
    {
        name: "Home & Kitchen",
        image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=500&q=80",
        description: "Essentials for your home and kitchen",
        isActive: true
    },
    {
        name: "Books",
        image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80",
        description: "Books from all genres and authors",
        isActive: true
    },
    {
        name: "Sports",
        image: "https://images.unsplash.com/photo-1505843279827-4b2b0c44b6c5?auto=format&fit=crop&w=500&q=80",
        description: "Sports equipment and accessories",
        isActive: true
    },
    {
        name: "Toys",
        image: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=500&q=80",
        description: "Toys and games for all ages",
        isActive: true
    },
    {
        name: "Beauty",
        image: "https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=500&q=80",
        description: "Beauty and personal care products",
        isActive: true
    },
    {
        name: "Automotive",
        image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=500&q=80",
        description: "Automotive parts and accessories",
        isActive: true
    },
    {
        name: "Grocery",
        image: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=500&q=80",
        description: "Daily grocery and food items",
        isActive: true
    },
    {
        name: "Health",
        image: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=500&q=80",
        description: "Health and wellness products",
        isActive: true
    }
];

const banners = [
    {
        title: "Summer Sale",
        description: "Up to 50% off on selected items",
        image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-...",
        link: "/products?discount=true",
        isActive: true,
        startDate: new Date("2025-03-26T17:00:26.816+00:00"),
        endDate: new Date("2025-04-25T17:00:26.816+00:00")
    }
];

const seedData = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing data
        await Product.deleteMany({});
        await Category.deleteMany({});
        await Banner.deleteMany({});
        console.log('Cleared existing data');

        // Insert new data
        await Category.insertMany(categories);
        console.log('Categories added');

        await Product.insertMany(products);
        console.log('Products added');

        await Banner.insertMany(banners);
        console.log('Banners added');

        console.log('Data seeding completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
};

seedData(); 