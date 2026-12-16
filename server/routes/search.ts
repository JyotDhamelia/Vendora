import express, { Request, Response } from 'express';
import Product from '../models/Product';
import Shop from '../models/Shop';
import Category from '../models/Category';

const router = express.Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const type = typeof req.query.type === 'string' ? req.query.type : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const minPrice = typeof req.query.minPrice === 'string' ? req.query.minPrice : '';
    const maxPrice = typeof req.query.maxPrice === 'string' ? req.query.maxPrice : '';
    const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : '';
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);

    const query: Record<string, unknown> = { isActive: true };
    const skip = (page - 1) * limit;

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ];
    }

    if (category) {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      query.price = priceFilter;
    }

    let sort: Record<string, 1 | -1> = { createdAt: -1 };
    switch (sortBy) {
      case 'price_asc':
        sort = { price: 1 };
        break;
      case 'price_desc':
        sort = { price: -1 };
        break;
      case 'newest':
        sort = { createdAt: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    let results: unknown[] = [];
    let total = 0;

    switch (type) {
      case 'products':
        [results, total] = await Promise.all([
          Product.find(query).populate('shop', 'shopName').sort(sort).skip(skip).limit(limit),
          Product.countDocuments(query)
        ]);
        break;

      case 'shops': {
        const shopQuery = q
          ? {
              $or: [
                { shopName: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } }
              ]
            }
          : {};
        [results, total] = await Promise.all([
          Shop.find(shopQuery).sort({ shopName: 1 }).skip(skip).limit(limit),
          Shop.countDocuments(shopQuery)
        ]);
        break;
      }

      case 'categories': {
        const categoryQuery = q ? { name: { $regex: q, $options: 'i' } } : {};
        [results, total] = await Promise.all([
          Category.find(categoryQuery).sort({ name: 1 }).skip(skip).limit(limit),
          Category.countDocuments(categoryQuery)
        ]);
        break;
      }

      default: {
        const [products, shops, categories] = await Promise.all([
          Product.find(query).populate('shop', 'shopName').sort(sort).limit(8),
          Shop.find(
            q
              ? {
                  $or: [
                    { shopName: { $regex: q, $options: 'i' } },
                    { description: { $regex: q, $options: 'i' } }
                  ]
                }
              : {}
          )
            .sort({ shopName: 1 })
            .limit(8),
          Category.find(q ? { name: { $regex: q, $options: 'i' } } : {})
            .sort({ name: 1 })
            .limit(8)
        ]);

        res.json({ products, shops, categories });
        return;
      }
    }

    res.json({
      results,
      total,
      page,
      pages: Math.ceil(total / limit),
      limit
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/suggestions', async (req: Request, res: Response): Promise<void> => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    if (!q) {
      res.json([]);
      return;
    }

    const [products, shops, categories] = await Promise.all([
      Product.find({
        $or: [{ name: { $regex: q, $options: 'i' } }, { description: { $regex: q, $options: 'i' } }]
      })
        .select('name image')
        .limit(5),
      Shop.find({ shopName: { $regex: q, $options: 'i' } })
        .select('shopName profilePicture')
        .limit(5),
      Category.find({ name: { $regex: q, $options: 'i' } })
        .select('name')
        .limit(5)
    ]);

    res.json({ products, shops, categories });
  } catch (error) {
    console.error('Suggestion error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
