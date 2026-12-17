import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app';
import User from '../models/User';
import Shop from '../models/Shop';
import Product from '../models/Product';
import ProductReview from '../models/ProductReview';
import ReviewSummary from '../models/ReviewSummary';
import { setAIProviderForTest, AIProvider } from '../services/ai';
import { generateReviewSummaryNow } from '../services/ai/reviewSummaryService';

describe('F2: Product Reviews & AI Review Summaries', () => {
  let mongo: MongoMemoryServer;
  const app = createApp();
  const originalEnv = process.env;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
    process.env = originalEnv;
    setAIProviderForTest(null);
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Shop.deleteMany({}),
      Product.deleteMany({}),
      ProductReview.deleteMany({}),
      ReviewSummary.deleteMany({})
    ]);
    process.env = {
      ...originalEnv,
      JWT_SECRET: 'test-jwt-secret',
      AI_ENABLED: 'true',
      AI_REVIEW_SUMMARY_ENABLED: 'true',
      AI_API_KEY: 'test-key',
      AI_REVIEW_MIN_COUNT: '5',
      AI_REVIEW_REFRESH_MINUTES: '60',
      AI_REVIEW_COUNT_DELTA: '3'
    };
    setAIProviderForTest(null);
  });

  async function seedProductWithReviews(count: number) {
    const vendor = await User.create({
      name: 'Vendor One',
      email: 'vendor@example.com',
      password: 'Password1',
      role: 'vendor'
    });
    const shop = await Shop.create({
      owner: vendor._id,
      shopName: 'Demo Shop',
      description: 'A great demo shop for testing',
      businessAddress: '123 Market St',
      phoneNumber: '9876543210',
      email: 'shop@example.com'
    });
    const product = await Product.create({
      name: 'Insulated Travel Mug',
      description: 'Keeps coffee hot for 8 hours',
      price: 1299,
      category: 'Home & Kitchen',
      image: 'https://res.cloudinary.com/demo/image/upload/mug.jpg',
      stock: 20,
      vendor: vendor._id,
      shop: shop._id,
      isActive: true
    });

    const users = [];
    for (let i = 0; i < count; i++) {
      const u = await User.create({
        name: `Buyer ${i + 1}`,
        email: `buyer${i + 1}@example.com`,
        password: 'Password1',
        role: 'customer'
      });
      users.push(u);
      await ProductReview.create({
        product: product._id,
        user: u._id,
        rating: i % 2 === 0 ? 5 : 4,
        comment: `Great mug number ${i + 1}, keeps drinks hot!`,
        userName: u.name
      });
    }

    return { vendor, product, users };
  }

  it('returns 204 when product has fewer than 5 reviews', async () => {
    const { product } = await seedProductWithReviews(3);
    const res = await request(app).get(`/api/products/${product._id}/review-summary`);
    expect(res.status).toBe(204);
  });

  it('rejects duplicate review from same user with 409', async () => {
    const { product, users } = await seedProductWithReviews(1);
    const token = jwt.sign({ userId: String(users[0]._id) }, process.env.JWT_SECRET!);

    const res = await request(app)
      .post(`/api/products/${product._id}/reviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 5, comment: 'Trying to review twice' });

    expect(res.status).toBe(409);
  });

  it('serves cached summary without triggering duplicate LLM calls', async () => {
    const { product } = await seedProductWithReviews(5);
    const mockGenerateJSON = jest.fn().mockResolvedValue({
      summary: 'Customers love how long it keeps coffee hot.',
      pros: ['Great heat retention', 'Sturdy lid'],
      cons: ['Slightly heavy'],
      sentiment: 'positive'
    });
    setAIProviderForTest({
      name: 'mock',
      supportsVision: false,
      embedText: jest.fn(),
      embedBatch: jest.fn(),
      generateText: jest.fn(),
      generateJSON: mockGenerateJSON,
      streamText: jest.fn()
    } as unknown as AIProvider);

    const generated = await generateReviewSummaryNow(String(product._id));
    expect(generated?.summary).toContain('coffee hot');
    expect(mockGenerateJSON).toHaveBeenCalledTimes(1);

    const res1 = await request(app).get(`/api/products/${product._id}/review-summary`);
    const res2 = await request(app).get(`/api/products/${product._id}/review-summary`);
    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);
    expect(res1.body.reviewCount).toBe(5);
    expect(mockGenerateJSON).toHaveBeenCalledTimes(1);
  });

  it('allows owner to edit and delete review, and returns 204 if AI is down with no cache', async () => {
    const { product, users } = await seedProductWithReviews(5);
    const review = await ProductReview.findOne({ product: product._id, user: users[0]._id });
    const token = jwt.sign({ userId: String(users[0]._id) }, process.env.JWT_SECRET!);

    const editRes = await request(app)
      .put(`/api/products/${product._id}/reviews/${review!._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 3, comment: 'Updated: lid is a bit tight' });
    expect(editRes.status).toBe(200);

    const delRes = await request(app)
      .delete(`/api/products/${product._id}/reviews/${review!._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    process.env.AI_API_KEY = '';
    const summaryRes = await request(app).get(`/api/products/${product._id}/review-summary`);
    expect(summaryRes.status).toBe(204);
  });
});

