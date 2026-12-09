const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');

const User = require('../models/User');
const Shop = require('../models/Shop');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Category = require('../models/Category');
const Banner = require('../models/Banner');
const ShopRating = require('../models/ShopRating');

async function clearDatabase() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const results = await Promise.all([
    User.deleteMany({}),
    Shop.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
    Category.deleteMany({}),
    Banner.deleteMany({}),
    ShopRating.deleteMany({})
  ]);

  const names = ['Users', 'Shops', 'Products', 'Carts', 'Orders', 'Categories', 'Banners', 'ShopRatings'];
  names.forEach((name, idx) => {
    console.log(`Deleted ${results[idx].deletedCount} from ${name}`);
  });

  await mongoose.disconnect();
  console.log('Database cleared successfully.');
}

clearDatabase().catch((err) => {
  console.error('Failed to clear database:', err);
  process.exit(1);
});
