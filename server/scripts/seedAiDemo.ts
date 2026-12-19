import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../config/db';
import User from '../models/User';
import Shop from '../models/Shop';
import Product from '../models/Product';
import ProductReview from '../models/ProductReview';
import Order from '../models/Order';

async function seedDemo() {
  await connectDB();

  let vendor = await User.findOne({ email: 'vendor.demo@vendora.local' });
  if (!vendor) {
    vendor = await User.create({
      name: 'Demo Vendor',
      email: 'vendor.demo@vendora.local',
      password: 'DemoVendor@123',
      role: 'vendor'
    });
  }

  let shop = await Shop.findOne({ owner: vendor._id });
  if (!shop) {
    shop = await Shop.create({
      owner: vendor._id,
      shopName: 'Vendora AI Showcase',
      description: 'Curated lifestyle, tech, and home essentials for AI feature demos.',
      businessAddress: '100 Innovation Way, Bengaluru',
      phoneNumber: '9876543210',
      email: 'vendor.demo@vendora.local'
    });
  }

  const sampleProducts = [
    {
      name: 'ThermoFlask Insulated Travel Mug 500ml',
      description:
        'Double-walled vacuum insulated stainless steel mug that keeps coffee or tea piping hot for up to 8 hours without condensation.',
      price: 1299,
      category: 'Home & Kitchen',
      image: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      stock: 40
    },
    {
      name: 'AeroStride Lightweight Running Hydration Belt',
      description:
        'Bounce-free waist pack with dual 250ml soft flasks, reflective trim, and zippered phone pocket for marathoners and daily runners.',
      price: 1499,
      category: 'Sports & Fitness',
      image: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      stock: 25
    },
    {
      name: 'PulseFit Wireless Sport Earbuds',
      description:
        'Sweat-resistant IPX7 Bluetooth earbuds with ear hooks, 24-hour charging case, and punchy bass for workouts.',
      price: 2499,
      category: 'Electronics',
      image: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      stock: 30
    },
    {
      name: 'Artisan Ceramic Pour-Over Coffee Dripper',
      description:
        'Hand-glazed stoneware pour-over cone for clean, aromatic morning brews at home or in the office.',
      price: 899,
      category: 'Home & Kitchen',
      image: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      stock: 18
    }
  ];

  const createdProducts = [];
  for (const item of sampleProducts) {
    let prod = await Product.findOne({ name: item.name, vendor: vendor._id });
    if (!prod) {
      prod = await Product.create({
        ...item,
        vendor: vendor._id,
        shop: shop._id,
        isActive: true
      });
    }
    createdProducts.push(prod);
  }

  const reviewers: Array<{ name: string; email: string; rating: number; comment: string }> = [
    {
      name: 'Aarav S.',
      email: 'aarav.demo@vendora.local',
      rating: 5,
      comment: 'Keeps my coffee hot through my entire morning commute. Zero leaks in my backpack.'
    },
    {
      name: 'Priya M.',
      email: 'priya.demo@vendora.local',
      rating: 5,
      comment: 'Great build quality and matte finish. Easy to clean and fits my car cup holder.'
    },
    {
      name: 'Rohan K.',
      email: 'rohan.demo@vendora.local',
      rating: 4,
      comment: 'Retains heat really well for 6+ hours, though the lid takes a firm twist to close.'
    },
    {
      name: 'Sneha T.',
      email: 'sneha.demo@vendora.local',
      rating: 5,
      comment: 'Bought this as a gift for a runner friend and she uses it every single day.'
    },
    {
      name: 'Vikram D.',
      email: 'vikram.demo@vendora.local',
      rating: 4,
      comment:
        'Solid value for the price. Slightly heavier than plastic tumblers but feels durable.'
    },
    {
      name: 'Ananya R.',
      email: 'ananya.demo@vendora.local',
      rating: 5,
      comment: 'Best travel mug I have owned. Tea stays warm all afternoon at my desk.'
    }
  ];

  const mug = createdProducts[0];
  let firstCustomerId = vendor._id;
  for (const rev of reviewers) {
    let u = await User.findOne({ email: rev.email });
    if (!u) {
      u = await User.create({
        name: rev.name,
        email: rev.email,
        password: 'DemoUser@123',
        role: 'customer'
      });
    }
    firstCustomerId = u._id;
    await ProductReview.updateOne(
      { product: mug._id, user: u._id },
      {
        $setOnInsert: {
          rating: rev.rating,
          comment: rev.comment,
          userName: rev.name
        }
      },
      { upsert: true }
    );
  }

  const existingOrders = await Order.countDocuments({ 'items.product': mug._id });
  if (existingOrders === 0) {
    await Order.create([
      {
        user: firstCustomerId,
        items: [
          { product: createdProducts[0]._id, quantity: 2, price: createdProducts[0].price },
          { product: createdProducts[1]._id, quantity: 1, price: createdProducts[1].price }
        ],
        totalAmount: createdProducts[0].price * 2 + createdProducts[1].price,
        shippingAddress: '42 MG Road, Bengaluru',
        status: 'delivered',
        paymentStatus: 'completed',
        paymentMethod: 'razorpay',
        orderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        user: firstCustomerId,
        items: [{ product: createdProducts[2]._id, quantity: 1, price: createdProducts[2].price }],
        totalAmount: createdProducts[2].price,
        shippingAddress: '42 MG Road, Bengaluru',
        status: 'delivered',
        paymentStatus: 'pending',
        paymentMethod: 'cod',
        orderDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ]);
  }

  console.log('AI Demo seed complete!');
  console.log('Demo Vendor -> Email: vendor.demo@vendora.local | Password: DemoVendor@123');
  console.log('Demo Customer -> Email: aarav.demo@vendora.local | Password: DemoUser@123');
  await mongoose.disconnect();
}

seedDemo().catch(async (err) => {
  console.error('Demo seed failed:', err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
