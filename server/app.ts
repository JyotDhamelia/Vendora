import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import compression from 'compression';
import errorHandler from './middleware/errorHandler';

import './models/User';
import './models/Shop';
import './models/Product';
import './models/Cart';
import './models/Order';
import './models/Category';
import './models/Banner';
import './models/ShopRating';
import './models/AiUsage';
import './models/ProductReview';
import './models/ReviewSummary';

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
import aiRoutes from './routes/ai';

export function createApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);

  if (process.env.NODE_ENV !== 'test') {
    app.use((req: Request, res: Response, next: NextFunction) => {
      const ua = req.get('user-agent') || '';
      if (req.path === '/health' && ua.startsWith('Render/')) {
        next();
        return;
      }
      const start = Date.now();
      res.on('finish', () => {
        console.log(
          `${new Date().toISOString()} - ${req.method} ${req.originalUrl} ${res.statusCode} (${Date.now() - start}ms)`
        );
      });
      next();
    });
  }

  // Lightweight health check before auth, rate limiters, and compression
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', uptime: Math.round(process.uptime()) });
  });

  app.use(
    compression({
      filter: (req, res) => {
        if (req.path === '/api/ai/chat' || req.originalUrl.startsWith('/api/ai/chat')) {
          return false;
        }
        return compression.filter(req, res);
      }
    })
  );
  app.use(cors());

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.originalUrl === '/api/payment/webhook') {
      next();
    } else {
      express.json()(req, res, next);
    }
  });

  app.use(express.urlencoded({ extended: true }));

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
  app.use('/api/ai', aiRoutes);

  app.get('/', (_req: Request, res: Response) => {
    res.json({ message: 'Welcome to Vendora API' });
  });

  app.use(errorHandler);

  return app;
}
