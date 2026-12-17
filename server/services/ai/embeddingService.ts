import crypto from 'crypto';
import Product from '../../models/Product';
import { getAIConfig } from '../../config/aiConfig';
import { getAIProvider } from './index';

export interface ProductEmbeddingFields {
  name: string;
  category: string;
  description: string;
  price: number;
}

let vectorCacheInvalidator: (() => void) | null = null;

export function registerVectorCacheInvalidator(fn: () => void): void {
  vectorCacheInvalidator = fn;
}

export function invalidateVectorCache(): void {
  if (vectorCacheInvalidator) vectorCacheInvalidator();
}

function getPriceBand(price: number): string {
  if (price < 500) return 'budget affordable under 500 INR';
  if (price < 2000) return 'mid-range 500 to 2000 INR';
  if (price < 10000) return 'upper mid-range 2000 to 10000 INR';
  return 'premium luxury over 10000 INR';
}

export function composeProductEmbeddingText(product: ProductEmbeddingFields): string {
  return [
    `Title: ${product.name}`,
    `Category: ${product.category}`,
    `Price: ${product.price} INR (${getPriceBand(product.price)})`,
    `Description: ${product.description}`
  ].join('\n');
}

export function computeEmbeddingTextHash(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}

export function getCurrentEmbeddingModelTag(): string {
  const cfg = getAIConfig();
  return `${cfg.embeddingModel}:${cfg.embeddingDim}`;
}

export async function embedProductById(productId: string): Promise<boolean> {
  try {
    const product = await Product.findById(productId)
      .select('name category description price embeddingTextHash embeddingModel')
      .lean();
    if (!product) return false;

    const text = composeProductEmbeddingText(product);
    const textHash = computeEmbeddingTextHash(text);
    const modelTag = getCurrentEmbeddingModelTag();

    if (product.embeddingTextHash === textHash && product.embeddingModel === modelTag) {
      return false;
    }

    const provider = getAIProvider();
    const embedding = await provider.embedText(text);

    await Product.updateOne(
      { _id: productId },
      {
        $set: {
          embedding,
          embeddingTextHash: textHash,
          embeddingModel: modelTag,
          embeddingUpdatedAt: new Date(),
          embeddingPendingRetry: false
        }
      }
    );
    invalidateVectorCache();
    return true;
  } catch (err) {
    await Product.updateOne(
      { _id: productId },
      { $set: { embeddingPendingRetry: true } }
    ).catch(() => undefined);
    console.warn(
      'Async product embedding failed, marked for retry:',
      err instanceof Error ? err.message : err
    );
    return false;
  }
}

export function scheduleProductEmbedding(productId: string): void {
  void embedProductById(productId);
}

export async function retryPendingEmbeddings(limit = 10): Promise<number> {
  const cfg = getAIConfig();
  if (!cfg.enabled || !cfg.apiKey) return 0;

  const pending = await Product.find({ embeddingPendingRetry: true, isActive: true })
    .select('_id')
    .limit(limit)
    .lean();

  let updated = 0;
  for (const doc of pending) {
    const ok = await embedProductById(String(doc._id));
    if (ok) updated++;
  }
  return updated;
}

