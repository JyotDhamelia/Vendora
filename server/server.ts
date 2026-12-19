import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db';
import { getAIConfig } from './config/aiConfig';
import { createApp } from './app';
import { retryPendingEmbeddings } from './services/ai/embeddingService';

console.log('Environment Variables Loaded:', {
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS ? 'Password is set' : 'Password is missing',
  nodeEnv: process.env.NODE_ENV,
  razorpayKey: process.env.RAZORPAY_KEY_ID ? 'Razorpay key is set' : 'Razorpay key is missing',
  aiEnabled: getAIConfig().enabled
});

const aiCfg = getAIConfig();
if (process.env.NODE_ENV === 'production' && aiCfg.vectorBackend === 'memory') {
  console.warn(
    'WARNING: AI_VECTOR_BACKEND is set to "memory" in production. Use "atlas" for MongoDB Atlas Vector Search.'
  );
}

connectDB().then(() => {
  void retryPendingEmbeddings(10).catch(() => undefined);
});

const KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000;

function startKeepAlive(): void {
  const baseUrl = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(
    /\/+$/,
    ''
  );
  if (process.env.NODE_ENV !== 'production' || !baseUrl) {
    return;
  }

  const healthUrl = `${baseUrl}/health`;
  const timer = setInterval(async () => {
    try {
      const res = await fetch(healthUrl, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) {
        console.warn(`Keep-alive ping returned ${res.status} for ${healthUrl}`);
      }
    } catch (err) {
      console.warn('Keep-alive ping failed:', err instanceof Error ? err.message : err);
    }
  }, KEEP_ALIVE_INTERVAL_MS);

  timer.unref();
  console.log(`Keep-alive ping scheduled every 5 minutes -> ${healthUrl}`);
}

const app = createApp();
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  startKeepAlive();
});
