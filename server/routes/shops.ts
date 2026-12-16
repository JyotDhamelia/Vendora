import express, { Request, Response } from 'express';
import Shop from '../models/Shop';
import ShopRating from '../models/ShopRating';
import User from '../models/User';
import Product from '../models/Product';
import auth, { AuthRequest } from '../middleware/auth';
import { createImageUpload } from '../config/upload';
import { uploadImageBuffer, deleteImageByUrl } from '../services/cloudinaryService';
import { ShopFormSchema, ShopRatingSchema } from '@vendora/shared';

const router = express.Router();
const upload = createImageUpload();

function parseSocialLinks(raw?: string): Array<{ platform: string; url: string }> {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Array<{ platform?: string; url?: string }>;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((link) => link.platform && link.platform.trim() !== '')
      .map((link) => ({
        platform: (link.platform || '').toLowerCase(),
        url: link.url || ''
      }));
  } catch {
    return [];
  }
}

router.post(
  '/',
  auth,
  upload.single('profilePicture'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const phoneNumber = req.body.shopMobileNumber || req.body.phoneNumber;

      const validation = ShopFormSchema.safeParse({
        shopName: req.body.shopName,
        description: req.body.description,
        businessAddress: req.body.businessAddress,
        phoneNumber,
        email: req.body.email
      });

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validation.error.errors.map((e) => e.message)
        });
        return;
      }

      const existingShop = await Shop.findOne({ owner: userId });
      if (existingShop) {
        res.status(400).json({
          success: false,
          message: 'You already have a shop. You cannot create multiple shops.'
        });
        return;
      }

      let profilePictureUrl: string | undefined;
      if (req.file) {
        const uploaded = await uploadImageBuffer(req.file.buffer, 'Vendora/Shops');
        profilePictureUrl = uploaded.url;
      }

      const socialMediaLinks = parseSocialLinks(req.body.socialMediaLinks);

      const shop = new Shop({
        owner: userId,
        shopName: validation.data.shopName,
        description: validation.data.description,
        businessAddress: validation.data.businessAddress,
        phoneNumber: validation.data.phoneNumber,
        email: validation.data.email,
        profilePicture: profilePictureUrl,
        ...(socialMediaLinks.length > 0 ? { socialMediaLinks } : {})
      });

      await shop.save();

      res.status(201).json({
        success: true,
        message: 'Shop created successfully',
        shop
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error creating shop';
      res.status(500).json({
        success: false,
        message: 'Error creating shop',
        error: msg
      });
    }
  }
);

router.get('/my-shop', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const shop = await Shop.findOne({ owner: req.user!.userId });
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }
    res.json(shop);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching shop';
    res.status(500).json({ message: 'Error fetching shop', error: msg });
  }
});

router.get('/test-auth', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({
    authenticated: true,
    user: req.user
  });
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }
    res.json(shop);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching shop';
    res.status(500).json({ message: 'Error fetching shop', error: msg });
  }
});

router.put(
  '/:id',
  auth,
  upload.single('profilePicture'),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const shop = await Shop.findById(req.params.id);
      if (!shop) {
        res.status(404).json({ message: 'Shop not found' });
        return;
      }

      if (shop.owner.toString() !== req.user!.userId) {
        res.status(403).json({ message: 'You are not authorized to update this shop' });
        return;
      }

      const updateData: Record<string, unknown> = {
        shopName: req.body.shopName,
        description: req.body.description,
        businessAddress: req.body.businessAddress,
        phoneNumber: req.body.phoneNumber || req.body.shopMobileNumber,
        email: req.body.email
      };

      if (req.body.socialMediaLinks) {
        updateData.socialMediaLinks = parseSocialLinks(req.body.socialMediaLinks);
      }

      if (req.file) {
        if (shop.profilePicture) {
          await deleteImageByUrl(shop.profilePicture);
        }
        const uploaded = await uploadImageBuffer(req.file.buffer, 'Vendora/Shops');
        updateData.profilePicture = uploaded.url;
      }

      const updatedShop = await Shop.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true
      });

      res.json({ message: 'Shop updated successfully', shop: updatedShop });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error updating shop';
      res.status(500).json({ message: 'Error updating shop', error: msg });
    }
  }
);

router.get('/:id/ratings', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    const userRating = await ShopRating.findOne({
      shop: req.params.id,
      user: req.user!.userId
    });

    const reviews = await ShopRating.find({
      shop: req.params.id,
      reviewText: { $exists: true, $ne: '' }
    })
      .sort('-createdAt')
      .limit(10)
      .select('rating reviewText userName createdAt updatedAt user');

    res.json({
      averageRating: shop.rating,
      totalReviews: shop.totalReviews,
      userRating: userRating ? userRating.rating : 0,
      userReview: userRating ? userRating.reviewText : '',
      reviews
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching ratings';
    res.status(500).json({ message: 'Error fetching ratings', error: msg });
  }
});

router.get('/:id/reviews', async (req: Request, res: Response): Promise<void> => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    const reviews = await ShopRating.find({
      shop: req.params.id,
      reviewText: { $exists: true, $ne: '' }
    })
      .sort('-createdAt')
      .limit(10)
      .select('rating reviewText userName createdAt updatedAt user');

    res.json({
      averageRating: shop.rating,
      totalReviews: shop.totalReviews,
      reviews
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching reviews';
    res.status(500).json({ message: 'Error fetching reviews', error: msg });
  }
});

router.post('/:id/ratings', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const parsed = ShopRatingSchema.safeParse({
      rating: req.body.rating,
      comment: req.body.reviewText
    });

    if (!parsed.success) {
      res.status(400).json({ message: parsed.error.errors[0]?.message || 'Invalid rating' });
      return;
    }

    const { rating } = parsed.data;
    const reviewText = req.body.reviewText ?? '';

    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    if (shop.owner.toString() === req.user!.userId) {
      res.status(403).json({ message: 'Shop owners cannot rate their own shops' });
      return;
    }

    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    let userRating = await ShopRating.findOne({
      shop: req.params.id,
      user: req.user!.userId
    });

    let oldRating = 0;
    let isUpdate = false;
    if (userRating) {
      isUpdate = true;
      oldRating = userRating.rating;
      userRating.rating = rating;
      userRating.reviewText = reviewText;
      userRating.userName = user.name;
      await userRating.save();
    } else {
      userRating = new ShopRating({
        shop: req.params.id,
        user: req.user!.userId,
        rating,
        reviewText,
        userName: user.name
      });
      await userRating.save();
      shop.totalReviews += 1;
    }

    if (oldRating > 0) {
      const totalRatingPoints = shop.rating * shop.totalReviews;
      shop.rating = (totalRatingPoints - oldRating + rating) / shop.totalReviews;
    } else {
      const totalRatingPoints = shop.rating * (shop.totalReviews - 1) + rating;
      shop.rating = totalRatingPoints / shop.totalReviews;
    }

    await shop.save();

    res.json({
      message: isUpdate ? 'Review updated successfully' : 'Rating submitted successfully',
      userRating,
      shopRating: shop.rating,
      totalReviews: shop.totalReviews
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error submitting rating';
    res.status(500).json({ message: 'Error submitting rating', error: msg });
  }
});

router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const shops = await Shop.find({ isActive: true })
      .select('shopName description profilePicture rating totalReviews')
      .sort('-createdAt');

    res.json(shops);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error fetching shops';
    res.status(500).json({ message: 'Error fetching shops', error: msg });
  }
});

router.delete('/:id', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    if (shop.owner.toString() !== req.user!.userId) {
      res.status(403).json({ message: 'You are not authorized to delete this shop' });
      return;
    }

    if (shop.profilePicture) {
      await deleteImageByUrl(shop.profilePicture);
    }

    await Product.deleteMany({ shop: shop._id });
    await Shop.findByIdAndDelete(req.params.id);

    res.json({ message: 'Shop deleted successfully' });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Error deleting shop';
    res.status(500).json({ message: 'Error deleting shop', error: msg });
  }
});

export default router;
