import express, { Request, Response } from 'express';
import {
  AIChatRequestSchema,
  ProductDraftRequestSchema,
  VendorAnalyticsRequestSchema
} from '@vendora/shared';
import { getAIConfig } from '../config/aiConfig';
import { createImageUpload } from '../config/upload';
import auth, { AuthRequest } from '../middleware/auth';
import admin from '../middleware/admin';
import { requireRole } from '../middleware/role';
import { requireAIFeature } from '../middleware/aiFeatureGuard';
import { createAIRateLimiter } from '../middleware/aiRateLimit';
import { validate } from '../middleware/validate';
import AiUsage from '../models/AiUsage';
import { AIUnavailableError } from '../services/ai';
import { generateProductDraft } from '../services/ai/productDraftService';
import {
  semanticSearchProducts,
  streamShoppingAssistant
} from '../services/ai/searchAndChatService';
import { runVendorAnalyticsQuery } from '../services/ai/vendorAnalyticsAIService';

const router = express.Router();
const upload = createImageUpload();
const descriptionLimiter = createAIRateLimiter('description');
const searchLimiter = createAIRateLimiter('search');
const chatLimiter = createAIRateLimiter('chat');
const analyticsLimiter = createAIRateLimiter('analytics');

router.get('/status', (_req: Request, res: Response): void => {
  const cfg = getAIConfig();
  const hasKey = Boolean(cfg.apiKey);
  const enabled = cfg.enabled && hasKey;

  res.json({
    enabled,
    search: enabled && cfg.features.search,
    reviewSummary: enabled && cfg.features.reviewSummary,
    description: enabled && cfg.features.description,
    analytics: enabled && cfg.features.analytics
  });
});

router.get('/usage-summary', admin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const summary = await AiUsage.aggregate([
      {
        $group: {
          _id: '$feature',
          totalCalls: { $sum: 1 },
          successCalls: { $sum: { $cond: ['$success', 1, 0] } },
          avgLatencyMs: { $avg: '$latencyMs' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ summary });
  } catch (error) {
    console.error('AI usage summary error:', error);
    res.status(500).json({ message: 'Failed to load AI usage summary' });
  }
});

router.post(
  '/product-draft',
  auth,
  requireRole('vendor', 'admin'),
  requireAIFeature('description'),
  descriptionLimiter,
  upload.single('image'),
  validate(ProductDraftRequestSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const body = req.body as {
        keywords: string;
        category?: string;
        tone?: 'professional' | 'friendly' | 'premium';
        regenerateInstruction?: string;
        imageUrl?: string;
      };

      const draft = await generateProductDraft({
        keywords: body.keywords,
        category: body.category,
        tone: body.tone ?? 'professional',
        regenerateInstruction: body.regenerateInstruction,
        imageUrl: body.imageUrl,
        userId: req.user!.userId,
        imageBuffer: req.file?.buffer,
        imageMimeType: req.file?.mimetype
      });

      res.json({ draft });
    } catch (error) {
      if (error instanceof AIUnavailableError) {
        res.status(503).json({
          message:
            'AI description generator is currently unavailable. Please fill the fields manually.',
          code: error.code
        });
        return;
      }
      console.error('Product draft error:', error);
      res.status(500).json({ message: 'Failed to generate product draft' });
    }
  }
);

router.get('/search', searchLimiter, async (req: Request, res: Response): Promise<void> => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : undefined;
    const minPriceRaw =
      typeof req.query.minPrice === 'string' ? Number(req.query.minPrice) : undefined;
    const maxPriceRaw =
      typeof req.query.maxPrice === 'string' ? Number(req.query.maxPrice) : undefined;
    const limitRaw = typeof req.query.limit === 'string' ? Number(req.query.limit) : 12;

    if (!q) {
      res.json({ products: [], appliedFilters: {}, mode: 'keyword' });
      return;
    }

    const result = await semanticSearchProducts({
      q,
      category: category || undefined,
      minPrice: Number.isFinite(minPriceRaw) ? minPriceRaw : undefined,
      maxPrice: Number.isFinite(maxPriceRaw) ? maxPriceRaw : undefined,
      limit: Number.isFinite(limitRaw) ? limitRaw : 12
    });

    res.json(result);
  } catch (error) {
    console.error('AI search error:', error);
    res.status(500).json({ message: 'Search failed' });
  }
});

router.post(
  '/chat',
  auth,
  requireAIFeature('search'),
  chatLimiter,
  validate(AIChatRequestSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    const sendEvent = (event: string, data: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };

    try {
      const { message, history } = req.body as {
        message: string;
        history: Array<{ role: 'user' | 'assistant'; content: string }>;
      };

      for await (const item of streamShoppingAssistant({
        message,
        history,
        userId: req.user!.userId,
        signal: abortController.signal
      })) {
        if (abortController.signal.aborted) break;
        if (item.type === 'chunk') {
          sendEvent('chunk', { text: item.text });
        } else if (item.type === 'products') {
          sendEvent('products', { products: item.products });
        }
      }

      sendEvent('done', {});
      res.end();
    } catch (error) {
      if (error instanceof AIUnavailableError) {
        sendEvent('error', { message: 'Assistant is unavailable, try search.' });
      } else {
        console.error('AI chat error:', error);
        sendEvent('error', { message: 'Assistant is unavailable, try search.' });
      }
      if (!res.writableEnded) {
        res.end();
      }
    }
  }
);

router.post(
  '/vendor-analytics',
  auth,
  requireRole('vendor'),
  requireAIFeature('analytics'),
  analyticsLimiter,
  validate(VendorAnalyticsRequestSchema),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { question } = req.body as { question: string };
      const result = await runVendorAnalyticsQuery(req.user!.userId, question);
      res.json(result);
    } catch (error) {
      if (error instanceof AIUnavailableError) {
        res.status(503).json({
          message:
            'AI analytics is currently unavailable. Your order dashboard remains active below.',
          code: error.code
        });
        return;
      }
      console.error('Vendor analytics error:', error);
      res.status(500).json({ message: 'Failed to analyze shop data' });
    }
  }
);

export default router;
