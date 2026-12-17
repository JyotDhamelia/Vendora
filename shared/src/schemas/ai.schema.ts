import { z } from 'zod';

// F2: Review Summary
export const ReviewSummaryOutputSchema = z.object({
  summary: z.string().trim().min(1).max(700),
  pros: z.array(z.string().trim().min(1).max(120)).max(4),
  cons: z.array(z.string().trim().min(1).max(120)).max(4),
  sentiment: z.enum(['positive', 'mixed', 'negative'])
});

export type ReviewSummaryOutput = z.infer<typeof ReviewSummaryOutputSchema>;

export const ProductReviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(1, 'Review comment is required').max(1000)
});

export type ProductReviewInput = z.infer<typeof ProductReviewInputSchema>;

// F3: Product Description Generator
export const ProductDraftRequestSchema = z.object({
  keywords: z.string().trim().min(2, 'Keywords are required').max(1000, 'Max 1000 characters'),
  category: z.string().trim().max(100).optional(),
  tone: z.enum(['professional', 'friendly', 'premium']).optional().default('professional'),
  regenerateInstruction: z.string().trim().max(200).optional(),
  imageUrl: z.string().trim().url().optional()
});

export type ProductDraftRequest = z.infer<typeof ProductDraftRequestSchema>;

export const ProductDraftOutputSchema = z.object({
  title: z.string().trim().min(1).max(80),
  shortDescription: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(1500),
  features: z.array(z.string().trim().min(1).max(150)).min(3).max(6),
  tags: z.array(z.string().trim().min(1).max(40)).max(8),
  suggestedCategory: z.string().trim().nullable()
});

export type ProductDraftOutput = z.infer<typeof ProductDraftOutputSchema>;

// F1: Search & RAG Chat
export const AIChatTurnSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(2000)
});

export const AIChatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(500, 'Max 500 characters'),
  history: z.array(AIChatTurnSchema).max(20).optional().default([])
});

export type AIChatRequest = z.infer<typeof AIChatRequestSchema>;

export const SearchPriceConstraintSchema = z.object({
  minPrice: z.number().nonnegative().nullable().optional(),
  maxPrice: z.number().positive().nullable().optional(),
  categoryHint: z.string().trim().nullable().optional(),
  cleanedQuery: z.string().trim().min(1)
});

// F4: Vendor Analytics Intent
export const AnalyticsMetricSchema = z.enum([
  'revenue',
  'order_count',
  'units_sold',
  'average_order_value',
  'average_rating',
  'review_count'
]);

export const AnalyticsGroupBySchema = z.enum([
  'none',
  'product',
  'category',
  'day',
  'week',
  'month',
  'order_status'
]);

export const AnalyticsDateRangePresetSchema = z.enum([
  'today',
  'yesterday',
  'last_7_days',
  'last_30_days',
  'this_month',
  'last_month',
  'this_year'
]);

export const AnalyticsIntentSchema = z.object({
  metric: AnalyticsMetricSchema,
  groupBy: AnalyticsGroupBySchema.default('none'),
  dateRange: z.union([
    AnalyticsDateRangePresetSchema,
    z.object({
      from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    })
  ]),
  filters: z
    .object({
      orderStatus: z
        .enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
        .nullable()
        .optional(),
      productId: z.string().trim().nullable().optional(),
      productName: z.string().trim().nullable().optional()
    })
    .optional()
    .default({}),
  sort: z.enum(['asc', 'desc']).default('desc'),
  limit: z.number().int().min(1).max(20).default(10),
  unsupported: z.boolean().default(false),
  reason: z.string().trim().max(300).nullable().optional()
});

export type AnalyticsIntent = z.infer<typeof AnalyticsIntentSchema>;

export const VendorAnalyticsRequestSchema = z.object({
  question: z
    .string()
    .trim()
    .min(2, 'Please enter a question')
    .max(300, 'Question must be 300 characters or fewer')
});

export interface AIStatusResponse {
  enabled: boolean;
  search: boolean;
  reviewSummary: boolean;
  description: boolean;
  analytics: boolean;
}

