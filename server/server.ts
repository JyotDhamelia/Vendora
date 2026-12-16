import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import compression from 'compression';
import connectDB from './config/db';
import errorHandler from './middleware/errorHandler';

dotenv.config();

import './models/User';
import './models/Shop';
import './models/Product';
import './models/Cart';
import './models/Order';
import './models/Category';
import './models/Banner';
import './models/ShopRating';

import homeRoutes from './routes/homeRoutes';
import authRoutes from './routes/auth';
import cartRoutes from './routes/cart';
import productRoutes from './routes/products';
import userRoutes from './routes/users';
import shopRoutes from './routes/shops';
import paymentRoutes from './routes/payment';
import orderRoutes from './routes/order';
import categoryRoutes from './routes/categories';
import searchRoutes from './routes/search';
import contactRoutes from './routes/contact';

console.log('Environment Variables Loaded:', {
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS ? 'Password is set' : 'Password is missing',
  nodeEnv: process.env.NODE_ENV,
  razorpayKey: process.env.RAZORPAY_KEY_ID ? 'Razorpay key is set' : 'Razorpay key is missing'
});

connectDB();

const app = express();

app.use(compression());
app.use(cors());

app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.originalUrl === '/api/payment/webhook') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });
}

const uploadsDir = path.join(__dirname, 'uploads');
if (fs.existsSync(uploadsDir)) {
  app.use(
    '/uploads',
    express.static(uploadsDir, {
      maxAge: 86400000
    })
  );
}

app.use('/api/home', homeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Welcome to Vendora API' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
