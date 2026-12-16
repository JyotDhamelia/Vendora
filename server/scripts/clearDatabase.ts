import path from 'path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User';
import Shop from '../models/Shop';
import Product from '../models/Product';
import Cart from '../models/Cart';
import Order from '../models/Order';
import Category from '../models/Category';
import Banner from '../models/Banner';
import ShopRating from '../models/ShopRating';

dotenv.config({ path: path.join(__dirname, '../.env') });

async function clearDatabase(): Promise<void> {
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

  const names = [
    'Users',
    'Shops',
    'Products',
    'Carts',
    'Orders',
    'Categories',
    'Banners',
    'ShopRatings'
  ];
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
