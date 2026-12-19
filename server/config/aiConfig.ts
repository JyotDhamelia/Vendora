export type AIVectorBackend = 'atlas' | 'memory';

export interface AIConfig {
  enabled: boolean;
  provider: string;
  apiKey: string;
  chatModel: string;
  embeddingModel: string;
  embeddingDim: number;
  vectorBackend: AIVectorBackend;
  features: {
    search: boolean;
    reviewSummary: boolean;
    description: boolean;
    analytics: boolean;
  };
  rateLimits: {
    windowMs: number;
    searchPerHour: number;
    chatPerHour: number;
    reviewSummaryPerHour: number;
    descriptionPerHour: number;
    analyticsPerHour: number;
  };
  timeouts: {
    generationMs: number;
    embeddingMs: number;
  };
  reviewSummary: {
    minReviews: number;
    refreshIntervalMs: number;
    countDeltaThreshold: number;
    lockTimeoutMs: number;
  };
}

function parseIntEnv(key: string, fallback: number): number {
  const raw = process.env[key];
  if (!raw) return fallback;
  const parsed = parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getAIConfig(): AIConfig {
  const envBackend = process.env.AI_VECTOR_BACKEND;
  const defaultBackend: AIVectorBackend =
    process.env.NODE_ENV === 'production' ? 'atlas' : 'memory';

  return {
    enabled: process.env.AI_ENABLED !== 'false',
    provider: (process.env.AI_PROVIDER || 'gemini').toLowerCase(),
    apiKey: process.env.AI_API_KEY || '',
    chatModel: process.env.AI_CHAT_MODEL || 'gemini-3.5-flash-lite',
    embeddingModel: process.env.AI_EMBEDDING_MODEL || 'gemini-embedding-001',
    embeddingDim: parseIntEnv('AI_EMBEDDING_DIM', 768),
    vectorBackend: envBackend === 'atlas' || envBackend === 'memory' ? envBackend : defaultBackend,
    features: {
      search: process.env.AI_SEARCH_ENABLED !== 'false',
      reviewSummary: process.env.AI_REVIEW_SUMMARY_ENABLED !== 'false',
      description: process.env.AI_DESCRIPTION_ENABLED !== 'false',
      analytics: process.env.AI_ANALYTICS_ENABLED !== 'false'
    },
    rateLimits: {
      windowMs: 60 * 60 * 1000,
      searchPerHour: parseIntEnv('AI_SEARCH_RATE_LIMIT', 60),
      chatPerHour: parseIntEnv('AI_CHAT_RATE_LIMIT', 20),
      reviewSummaryPerHour: parseIntEnv('AI_SUMMARY_RATE_LIMIT', 60),
      descriptionPerHour: parseIntEnv('AI_DESCRIPTION_RATE_LIMIT', 10),
      analyticsPerHour: parseIntEnv('AI_ANALYTICS_RATE_LIMIT', 15)
    },
    timeouts: {
      generationMs: parseIntEnv('AI_GENERATION_TIMEOUT_MS', 15000),
      embeddingMs: parseIntEnv('AI_EMBEDDING_TIMEOUT_MS', 10000)
    },
    reviewSummary: {
      minReviews: parseIntEnv('AI_REVIEW_MIN_COUNT', 5),
      refreshIntervalMs: parseIntEnv('AI_REVIEW_REFRESH_MINUTES', 60) * 60 * 1000,
      countDeltaThreshold: parseIntEnv('AI_REVIEW_COUNT_DELTA', 3),
      lockTimeoutMs: 2 * 60 * 1000
    }
  };
}
