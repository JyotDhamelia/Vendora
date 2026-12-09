const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');

const User = require('../models/User');
const Shop = require('../models/Shop');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Banner = require('../models/Banner');
const { uploadImageUrl } = require('../services/cloudinaryService');

const BANNERS_DATA = [
  {
    title: 'Next-Gen Audio & Tech',
    description: 'Upgrade your daily setup with noise-canceling headphones, mechanical keyboards, and smart essentials.',
    sourceUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80',
    link: '/products'
  },
  {
    title: 'Minimalist Everyday Fashion',
    description: 'Timeless watches, leather accessories, and crafted apparel from independent studios.',
    sourceUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
    link: '/products'
  },
  {
    title: 'Warm Modern Living',
    description: 'Handpicked lamps, ceramicware, and desk accents designed for calm workspaces and homes.',
    sourceUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=80',
    link: '/products'
  }
];

const CATEGORIES_DATA = [
  {
    name: 'Electronics',
    description: 'Headphones, keyboards, smartwatches, and everyday tech.',
    sourceUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Fashion',
    description: 'Apparel, footwear, and everyday wardrobe staples.',
    sourceUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Home & Kitchen',
    description: 'Lighting, ceramics, and thoughtfully crafted home essentials.',
    sourceUrl: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Watches & Accessories',
    description: 'Classic timepieces, leather bags, and everyday carry.',
    sourceUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Sports & Fitness',
    description: 'Training gear, insulated bottles, and recovery essentials.',
    sourceUrl: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80'
  },
  {
    name: 'Books & Stationery',
    description: 'Hardcover notebooks, fountain pens, and desk organization.',
    sourceUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'
  }
];

const VENDORS_AND_SHOPS = [
  {
    user: {
      name: 'Aarav Mehta',
      email: 'vendor1@vendora.in',
      password: 'Vendor@123',
      role: 'vendor',
      phone: '9820112233'
    },
    shop: {
      shopName: 'UrbanTech Studio',
      description: 'Curated wireless audio, mechanical keyboards, and modern workspace accessories.',
      businessAddress: '42 Linking Road, Bandra West, Mumbai, Maharashtra 400050',
      phoneNumber: '9820112233',
      email: 'hello@urbantech.in',
      rating: 4.8,
      totalReviews: 34,
      sourceUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=600&q=80'
    }
  },
  {
    user: {
      name: 'Diya Kapoor',
      email: 'vendor2@vendora.in',
      password: 'Vendor@123',
      role: 'vendor',
      phone: '9811223344'
    },
    shop: {
      shopName: 'Aether Atelier',
      description: 'Independent fashion label offering minimalist watches, leather bags, and outerwear.',
      businessAddress: '18 Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038',
      phoneNumber: '9811223344',
      email: 'care@aetheratelier.in',
      rating: 4.7,
      totalReviews: 21,
      sourceUrl: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=600&q=80'
    }
  },
  {
    user: {
      name: 'Rohan Sharma',
      email: 'vendor3@vendora.in',
      password: 'Vendor@123',
      role: 'vendor',
      phone: '9876543210'
    },
    shop: {
      shopName: 'Hearth & Haven',
      description: 'Handcrafted home decor, ceramic mugs, ambient lighting, and stationery.',
      businessAddress: '74 Khan Market, New Delhi, Delhi 110003',
      phoneNumber: '9876543210',
      email: 'support@hearthhaven.in',
      rating: 4.9,
      totalReviews: 29,
      sourceUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'
    }
  }
];

const PRODUCTS_DATA = [
  {
    name: 'Studio ANC Wireless Headphones',
    description: 'Over-ear active noise-canceling headphones with 35-hour battery life, multipoint Bluetooth 5.3, and memory-foam cushions.',
    price: 7999,
    category: 'Electronics',
    stock: 22,
    shopIndex: 0,
    sourceUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Tactile Mechanical Keyboard 75%',
    description: 'Compact aluminum wireless mechanical keyboard with hot-swappable tactile switches and PBT keycaps.',
    price: 6499,
    category: 'Electronics',
    stock: 15,
    shopIndex: 0,
    sourceUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Pro Portable Bluetooth Speaker',
    description: 'Water-resistant 360-degree portable speaker with deep bass and 18-hour playback.',
    price: 3499,
    category: 'Electronics',
    stock: 30,
    shopIndex: 0,
    sourceUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Chrono Minimalist Leather Watch',
    description: 'Brushed stainless steel 40mm case paired with full-grain tan Italian leather strap and sapphire crystal.',
    price: 5499,
    category: 'Watches & Accessories',
    stock: 18,
    shopIndex: 1,
    sourceUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Heritage Leather Weekender Bag',
    description: 'Handcrafted full-grain leather duffle with padded laptop sleeve and brass hardware.',
    price: 8999,
    category: 'Watches & Accessories',
    stock: 10,
    shopIndex: 1,
    sourceUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Classic Polarized Aviator Sunglasses',
    description: 'Lightweight titanium-alloy frame with UV400 polarized lenses and hard travel case.',
    price: 2299,
    category: 'Watches & Accessories',
    stock: 28,
    shopIndex: 1,
    sourceUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Everyday Linen Overshirt',
    description: 'Breathable 100% organic linen overshirt tailored for year-round Indian weather.',
    price: 2799,
    category: 'Fashion',
    stock: 35,
    shopIndex: 1,
    sourceUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Court Low-Top Sneakers',
    description: 'Clean white leather-look court sneakers with cushioned OrthoLite-style insole.',
    price: 3999,
    category: 'Fashion',
    stock: 24,
    shopIndex: 1,
    sourceUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Nordic Warm Table Lamp',
    description: 'Matte metal and frosted glass ambient bedside/desk lamp with 3-step touch dimmer.',
    price: 2499,
    category: 'Home & Kitchen',
    stock: 20,
    shopIndex: 2,
    sourceUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Artisan Stoneware Pour-Over Set',
    description: 'Hand-glazed ceramic coffee dripper and matching carafe for smooth morning brews.',
    price: 1899,
    category: 'Home & Kitchen',
    stock: 26,
    shopIndex: 2,
    sourceUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Insulated Stainless Steel Flask (750ml)',
    description: 'Double-wall vacuum-insulated bottle keeping drinks cold for 24 hours or hot for 12 hours.',
    price: 1199,
    category: 'Sports & Fitness',
    stock: 45,
    shopIndex: 2,
    sourceUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80'
  },
  {
    name: 'Dot-Grid Hardcover Journal & Pen',
    description: '120gsm fountain-pen-friendly ivory paper notebook with lay-flat binding and brass pen.',
    price: 899,
    category: 'Books & Stationery',
    stock: 50,
    shopIndex: 2,
    sourceUrl: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80'
  }
];

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured in server/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // 1. Upload & seed banners
  console.log('Uploading banners to Cloudinary (Vendora/Banners)...');
  for (const b of BANNERS_DATA) {
    const uploaded = await uploadImageUrl(b.sourceUrl, 'Vendora/Banners');
    await Banner.create({
      title: b.title,
      description: b.description,
      image: uploaded.url,
      link: b.link,
      isActive: true
    });
  }
  console.log(`Seeded ${BANNERS_DATA.length} banners.`);

  // 2. Upload & seed categories
  console.log('Uploading categories to Cloudinary (Vendora/Categories)...');
  for (const c of CATEGORIES_DATA) {
    const uploaded = await uploadImageUrl(c.sourceUrl, 'Vendora/Categories');
    await Category.create({
      name: c.name,
      description: c.description,
      image: uploaded.url,
      isActive: true
    });
  }
  console.log(`Seeded ${CATEGORIES_DATA.length} categories.`);

  // 3. Seed demo customer
  await User.create({
    name: 'Priya Nair',
    email: 'customer@vendora.in',
    password: 'Customer@123',
    role: 'customer',
    phone: '9898989898'
  });

  // 4. Upload & seed vendors + shops
  console.log('Uploading shop logos to Cloudinary (Vendora/Shops)...');
  const createdShops = [];
  for (const entry of VENDORS_AND_SHOPS) {
    const vendorUser = await User.create(entry.user);
    const uploaded = await uploadImageUrl(entry.shop.sourceUrl, 'Vendora/Shops');
    const shop = await Shop.create({
      owner: vendorUser._id,
      shopName: entry.shop.shopName,
      description: entry.shop.description,
      businessAddress: entry.shop.businessAddress,
      phoneNumber: entry.shop.phoneNumber,
      email: entry.shop.email,
      rating: entry.shop.rating,
      totalReviews: entry.shop.totalReviews,
      profilePicture: uploaded.url
    });
    createdShops.push({ user: vendorUser, shop });
  }
  console.log(`Seeded ${createdShops.length} vendors and shops.`);

  // 5. Upload & seed products
  console.log('Uploading products to Cloudinary (Vendora/Products)...');
  for (const p of PRODUCTS_DATA) {
    const { user, shop } = createdShops[p.shopIndex];
    const uploaded = await uploadImageUrl(p.sourceUrl, 'Vendora/Products');
    await Product.create({
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category,
      image: uploaded.url,
      stock: p.stock,
      vendor: user._id,
      shop: shop._id,
      isActive: true
    });
  }
  console.log(`Seeded ${PRODUCTS_DATA.length} products.`);

  await mongoose.disconnect();
  console.log('Cloudinary seeding complete!');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
