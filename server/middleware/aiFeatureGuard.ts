import { Request, Response, NextFunction } from 'express';
import { AIConfig, getAIConfig } from '../config/aiConfig';

export type AIFeatureFlag = keyof AIConfig['features'];

export function requireAIFeature(feature: AIFeatureFlag) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const cfg = getAIConfig();
    if (!cfg.enabled || !cfg.features[feature]) {
      res.status(503).json({ message: 'AI disabled', code: 'AI_DISABLED' });
      return;
    }
    next();
  };
}

