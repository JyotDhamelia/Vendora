import express, { Request, Response } from 'express';
import Product from '../models/Product';
import Shop from '../models/Shop';
import Category from '../models/Category';
import auth, { AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { ProductFormSchema, ProductReviewInputSchema } from '@vendora/shared';
import { createImageUpload } from '../config/upload';
import { uploadImageBuffer, deleteImageByUrl } from '../services/cloudinaryService';
import ProductReview from '../models/ProductReview';
import { createAIRateLimiter } from '../middleware/aiRateLimit';
import { getOrTriggerReviewSummary } from '../services/ai/reviewSummaryService';
import {
  invalidateVectorCache,
  scheduleProductEmbedding
} from '../services/ai/embeddingService';

const reviewSummaryLimiter = createAIRateLimiter('reviewSummary');

const router = express.Router();
const upload = createImageUpload();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const categoryId = typeof req.query.category === 'string' ? req.query.category : '';

    if (categoryId) {
      try {
        const category = await Category.findById(categoryId);
        if (!category) {
          res.json([]);
          return;
        }

        const allProducts = await Product.find({ isActive: true })
          .select('name description price image category stock isActive')
          .lean();

        const filteredProducts = allProducts.filter(
          (product) =>
            product.category && product.category.toLowerCase() === category.name.toLowerCase()
        );
        res.json(filteredProducts);
        return;
      } catch {
        res.json([]);
        return;
      }
    }

    const products = await Product.find({ isActive: true })
      .select('name description price image category stock isActive')
      .lean();

    res.json(products);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching products';
    res.status(500).json({ message: 'Error fetching products', error: msg });
  }
});

router.get('/vendor/products', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await Product.find({ vendor: req.user!.userId })
      .sort({ createdAt: -1 })
      .lean();

    res.json(products);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching products';
    res.status(500).json({ message: 'Error fetching products', error: msg });
  }
});

router.get('/latest/products', async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 6;
    const products = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(Number.isFinite(limit) ? limit : 6)
      .lean();

    res.json(products);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching products';
    res.status(500).json({ message: 'Error fetching products', error: msg });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('vendor', 'name')
      .populate('shop', 'shopName');

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    res.json(product);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching product';
    res.status(500).json({ message: 'Error fetching product', error: msg });
  }
});

router.post(
  '/',
  auth,
  upload.single('image'),
  validate(ProductFormSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const shop = await Shop.findOne({ owner: req.user!.userId });
      if (!shop) {
        res.status(404).json({ message: 'You must create a shop before adding products' });
        return;
      }

      let imageUrl: string | undefined;
      if (req.file) {
        const uploaded = await uploadImageBuffer(req.file.buffer, 'Vendora/Products');
        imageUrl = uploaded.url;
      }

      const { name, description, price, category, stock } = req.body as {
        name: string;
        description: string;
        price: number;
        category: string;
        stock: number;
      };

      const product = new Product({
        name,
        description,
        price,
        category,
        stock,
        image: imageUrl || '',
        vendor: req.user!.userId,
        shop: shop._id,
        isActive: true
      });

      await product.save();
      scheduleProductEmbedding(String(product._id));
      res.status(201).json({ message: 'Product created successfully', product });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error creating product';
      res.status(500).json({ message: 'Error creating product', error: msg });
    }
  }
);

router.put('/:id', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (product.vendor.toString() !== req.user!.userId) {
      res.status(403).json({ message: 'You are not authorized to update this product' });
      return;
    }

    const { name, description, price, stock, category, isActive } = req.body as {
      name?: string;
      description?: string;
      price?: number;
      stock?: number;
      category?: string;
      isActive?: boolean;
    };

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);
    if (category !== undefined) product.category = category;
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    await product.save();
    scheduleProductEmbedding(String(product._id));
    res.json({ message: 'Product updated successfully', product });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error updating product';
    res.status(500).json({ message: 'Error updating product', error: msg });
  }
});

router.patch('/:id/toggle-status', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (product.vendor.toString() !== req.user!.userId) {
      res.status(403).json({ message: 'You are not authorized to update this product' });
      return;
    }

    product.isActive =
      req.body.isActive !== undefined ? Boolean(req.body.isActive) : !product.isActive;
    await product.save();
    invalidateVectorCache();

    res.json({ message: 'Product status updated successfully', product });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error updating product status';
    res.status(500).json({ message: 'Error updating product status', error: msg });
  }
});

router.delete('/:id', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (product.vendor.toString() !== req.user!.userId) {
      res.status(403).json({ message: 'You are not authorized to delete this product' });
      return;
    }

    if (product.image) {
      await deleteImageByUrl(product.image);
    }

    await Product.findByIdAndDelete(req.params.id);
    invalidateVectorCache();
    res.json({ message: 'Product deleted successfully' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error deleting product';
    res.status(500).json({ message: 'Error deleting product', error: msg });
  }
});

router.get('/:id/reviews', async (req: Request, res: Response): Promise<void> => {
  try {
    const reviews = await ProductReview.find({ product: req.params.id })
      .sort({ createdAt: -1 })
      .select('rating comment userName user createdAt updatedAt')
      .lean();

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
        : 0;

    res.json({ reviews, totalReviews, averageRating });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching reviews';
    res.status(500).json({ message: 'Error fetching reviews', error: msg });
  }
});

router.post(
  '/:id/reviews',
  auth,
  validate(ProductReviewInputSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const product = await Product.findById(req.params.id).select('_id');
      if (!product) {
        res.status(404).json({ message: 'Product not found' });
        return;
      }

      const { rating, comment } = req.body as { rating: number; comment: string };
      const review = await ProductReview.create({
        product: req.params.id,
        user: req.user!.userId,
        rating,
        comment,
        userName: req.user!.name
      });

      res.status(201).json({ review });
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        (error as { code?: number }).code === 11000
      ) {
        res.status(409).json({ message: 'You have already reviewed this product' });
        return;
      }
      const msg = error instanceof Error ? error.message : 'Error creating review';
      res.status(500).json({ message: 'Error creating review', error: msg });
    }
  }
);

router.put(
  '/:id/reviews/:reviewId',
  auth,
  validate(ProductReviewInputSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const review = await ProductReview.findOne({
        _id: req.params.reviewId,
        product: req.params.id
      });
      if (!review) {
        res.status(404).json({ message: 'Review not found' });
        return;
      }
      if (review.user.toString() !== req.user!.userId) {
        res.status(403).json({ message: 'Not authorized to edit this review' });
        return;
      }

      const { rating, comment } = req.body as { rating: number; comment: string };
      review.rating = rating;
      review.comment = comment;
      await review.save();

      res.json({ review });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error updating review';
      res.status(500).json({ message: 'Error updating review', error: msg });
    }
  }
);

router.delete(
  '/:id/reviews/:reviewId',
  auth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const review = await ProductReview.findOne({
        _id: req.params.reviewId,
        product: req.params.id
      });
      if (!review) {
        res.status(404).json({ message: 'Review not found' });
        return;
      }
      if (review.user.toString() !== req.user!.userId) {
        res.status(403).json({ message: 'Not authorized to delete this review' });
        return;
      }

      await ProductReview.deleteOne({ _id: review._id });
      res.json({ message: 'Review deleted' });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error deleting review';
      res.status(500).json({ message: 'Error deleting review', error: msg });
    }
  }
);

router.get(
  '/:id/review-summary',
  reviewSummaryLimiter,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const summary = await getOrTriggerReviewSummary(String(req.params.id));
      if (!summary) {
        res.status(204).send();
        return;
      }

      res.json({
        summary: summary.summary,
        pros: summary.pros,
        cons: summary.cons,
        sentiment: summary.sentiment,
        reviewCount: summary.reviewCount,
        generatedAt: summary.generatedAt
      });
    } catch {
      res.status(204).send();
    }
  }
);

export default router;
