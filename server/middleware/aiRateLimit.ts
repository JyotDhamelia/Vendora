import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { Request, Response } from 'express';
import { AuthRequest } from './auth';
import { getAIConfig } from '../config/aiConfig';

export function createAIRateLimiter(
  feature: 'search' | 'chat' | 'reviewSummary' | 'description' | 'analytics'
) {
  const cfg = getAIConfig();
  const maxMap: Record<typeof feature, number> = {
    search: cfg.rateLimits.searchPerHour,
    chat: cfg.rateLimits.chatPerHour,
    reviewSummary: cfg.rateLimits.reviewSummaryPerHour,
    description: cfg.rateLimits.descriptionPerHour,
    analytics: cfg.rateLimits.analyticsPerHour
  };

  return rateLimit({
    windowMs: cfg.rateLimits.windowMs,
    max: () => maxMap[feature],
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request) => {
      const authReq = req as AuthRequest;
      if (authReq.user?.userId) {
        return `user:${authReq.user.userId}`;
      }
      return `ip:${ipKeyGenerator(req.ip || '127.0.0.1')}`;
    },
    handler: (_req: Request, res: Response) => {
      res.setHeader('Retry-After', String(Math.ceil(cfg.rateLimits.windowMs / 1000)));
      res.status(429).json({
        message: 'Too many AI requests. Please try again later.',
        code: 'AI_RATE_LIMIT'
      });
    }
  });
}
