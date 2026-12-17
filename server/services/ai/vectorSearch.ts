import mongoose from 'mongoose';
import Product from '../../models/Product';
import { getAIConfig } from '../../config/aiConfig';
import { registerVectorCacheInvalidator } from './embeddingService';

export interface VectorSearchFilters {
  category?: string;
  vendorId?: string;
  minPrice?: number;
  maxPrice?: number;
  onlyActive?: boolean;
}

export interface VectorSearchProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  isActive: boolean;
  shop?: { _id: string; shopName?: string } | string;
  vendor?: { _id: string; name?: string } | string;
  score: number;
}

interface CachedProductVector {
  doc: Omit<VectorSearchProduct, 'score'>;
  embedding: number[];
}

let memoryCache: CachedProductVector[] | null = null;
registerVectorCacheInvalidator(() => {
  memoryCache = null;
});

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function loadMemoryVectorCache(): Promise<CachedProductVector[]> {
  if (memoryCache) return memoryCache;

  const docs = await Product.find({
    isActive: true,
    embedding: { $exists: true, $ne: [] }
  })
    .select('name description price category image stock isActive shop vendor +embedding')
    .populate('shop', 'shopName')
    .limit(500)
    .lean();

  memoryCache = docs
    .filter((d) => Array.isArray(d.embedding) && d.embedding.length > 0)
    .map((d) => {
      const { embedding, ...rest } = d;
      return {
        doc: {
          ...rest,
          _id: String(rest._id)
        } as unknown as Omit<VectorSearchProduct, 'score'>,
        embedding: embedding as number[]
      };
    });

  return memoryCache;
}

async function vectorSearchMemory(
  queryEmbedding: number[],
  filters: VectorSearchFilters,
  limit: number
): Promise<VectorSearchProduct[]> {
  const entries = await loadMemoryVectorCache();

  const filtered = entries.filter(({ doc }) => {
    if (filters.onlyActive !== false && !doc.isActive) return false;
    if (
      filters.category &&
      doc.category.toLowerCase() !== filters.category.trim().toLowerCase()
    ) {
      return false;
    }
    if (filters.vendorId && String(doc.vendor) !== filters.vendorId) {
      return false;
    }
    if (filters.minPrice !== undefined && doc.price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && doc.price > filters.maxPrice) return false;
    return true;
  });

  return filtered
    .map(({ doc, embedding }) => ({
      ...doc,
      score: cosineSimilarity(queryEmbedding, embedding)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

async function vectorSearchAtlas(
  queryEmbedding: number[],
  filters: VectorSearchFilters,
  limit: number
): Promise<VectorSearchProduct[]> {
  const filterClauses: Record<string, unknown> = {
    isActive: filters.onlyActive !== false
  };
  if (filters.category) {
    filterClauses.category = filters.category;
  }
  if (filters.vendorId) {
    filterClauses.vendor = new mongoose.Types.ObjectId(filters.vendorId);
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (filters.minPrice !== undefined) priceRange.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) priceRange.$lte = filters.maxPrice;
    filterClauses.price = priceRange;
  }

  const results = await Product.aggregate([
    {
      $vectorSearch: {
        index: 'product_embedding_index',
        path: 'embedding',
        queryVector: queryEmbedding,
        numCandidates: Math.max(limit * 10, 50),
        limit,
        filter: filterClauses
      }
    },
    {
      $lookup: {
        from: 'shops',
        localField: 'shop',
        foreignField: '_id',
        as: 'shopDoc'
      }
    },
    {
      $project: {
        name: 1,
        description: 1,
        price: 1,
        category: 1,
        image: 1,
        stock: 1,
        isActive: 1,
        vendor: 1,
        shop: {
          $cond: [
            { $gt: [{ $size: '$shopDoc' }, 0] },
            {
              _id: { $arrayElemAt: ['$shopDoc._id', 0] },
              shopName: { $arrayElemAt: ['$shopDoc.shopName', 0] }
            },
            '$shop'
          ]
        },
        score: { $meta: 'vectorSearchScore' }
      }
    }
  ]);

  return results.map((r) => ({ ...r, _id: String(r._id) })) as VectorSearchProduct[];
}

export async function vectorSearch(
  queryEmbedding: number[],
  filters: VectorSearchFilters = {},
  limit = 10
): Promise<VectorSearchProduct[]> {
  const cfg = getAIConfig();
  if (cfg.vectorBackend === 'atlas') {
    return vectorSearchAtlas(queryEmbedding, filters, limit);
  }
  return vectorSearchMemory(queryEmbedding, filters, limit);
}

