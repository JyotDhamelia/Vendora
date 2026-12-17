import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../config/db';
import Product from '../models/Product';
import {
  composeProductEmbeddingText,
  computeEmbeddingTextHash,
  getCurrentEmbeddingModelTag
} from '../services/ai/embeddingService';
import { getAIProvider } from '../services/ai';

const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 1000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runBackfill(): Promise<void> {
  await connectDB();
  const provider = getAIProvider();
  const modelTag = getCurrentEmbeddingModelTag();

  const products = await Product.find({ isActive: true })
    .select('name category description price embeddingTextHash embeddingModel')
    .lean();

  const toEmbed = products.filter((p) => {
    const hash = computeEmbeddingTextHash(composeProductEmbeddingText(p));
    return p.embeddingTextHash !== hash || p.embeddingModel !== modelTag;
  });

  console.log(
    `Found ${products.length} active products; ${toEmbed.length} need embedding (${modelTag}).`
  );

  let processed = 0;
  for (let i = 0; i < toEmbed.length; i += BATCH_SIZE) {
    const batch = toEmbed.slice(i, i + BATCH_SIZE);
    const texts = batch.map((p) => composeProductEmbeddingText(p));
    const vectors = await provider.embedBatch(texts);

    const ops = batch.map((p, idx) => ({
      updateOne: {
        filter: { _id: p._id },
        update: {
          $set: {
            embedding: vectors[idx],
            embeddingTextHash: computeEmbeddingTextHash(texts[idx]),
            embeddingModel: modelTag,
            embeddingUpdatedAt: new Date(),
            embeddingPendingRetry: false
          }
        }
      }
    }));

    await Product.bulkWrite(ops);
    processed += batch.length;
    console.log(`Embedded ${processed}/${toEmbed.length} products...`);

    if (i + BATCH_SIZE < toEmbed.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  console.log('Embedding backfill complete.');
  await mongoose.disconnect();
}

runBackfill().catch(async (err) => {
  console.error('Backfill failed:', err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});

