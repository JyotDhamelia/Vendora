import { Request, Response } from 'express';
import Category from '../models/Category';
import Product from '../models/Product';
import Banner from '../models/Banner';

export const getHomeData = async (_req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find({ isActive: true })
      .select('name image description')
      .sort({ createdAt: -1 })
      .limit(8);

    const featuredProducts = await Product.find({ isActive: true })
      .select('_id name price image category description')
      .sort({ createdAt: -1 })
      .limit(8);

    const banners = await Banner.find({ isActive: true })
      .select('title description image link')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      categories,
      featuredProducts,
      banners
    });
  } catch (error) {
    console.error('Error fetching home data:', error);
    res.status(500).json({ message: 'Error fetching home data' });
  }
};
