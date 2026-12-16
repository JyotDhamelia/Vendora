import express, { Request, Response } from 'express';
import Category from '../models/Category';
import Product from '../models/Product';
import auth from '../middleware/auth';
import admin from '../middleware/admin';

const router = express.Router();

router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }
    res.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', [auth, admin], async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, image } = req.body as {
      name: string;
      description?: string;
      image?: string;
    };

    const existing = await Category.findOne({ name });
    if (existing) {
      res.status(400).json({ error: 'Category already exists' });
      return;
    }

    const category = new Category({
      name,
      description: description || '',
      image: image || ''
    });

    await category.save();
    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', [auth, admin], async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description, image } = req.body as {
      name?: string;
      description?: string;
      image?: string;
    };

    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    if (name && name !== category.name) {
      const categoryExists = await Category.findOne({ name });
      if (categoryExists) {
        res.status(400).json({ error: 'Category with this name already exists' });
        return;
      }
      category.name = name;
    }

    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;

    await category.save();
    res.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', [auth, admin], async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: 'Category removed' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id/products', async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    const products = await Product.find({ category: category.name })
      .populate('shop', 'shopName')
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    console.error('Error fetching category products:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
