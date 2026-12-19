import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app';
import User from '../models/User';
import Category from '../models/Category';
import { AIProvider, setAIProviderForTest } from '../services/ai';

describe('F3: POST /api/ai/product-draft', () => {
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
    await Promise.all([User.deleteMany({}), Category.deleteMany({})]);
    process.env = {
      ...originalEnv,
      JWT_SECRET: 'test-jwt-secret',
      AI_ENABLED: 'true',
      AI_DESCRIPTION_ENABLED: 'true',
      AI_API_KEY: 'test-key'
    };
    setAIProviderForTest(null);
  });

  it('rejects unauthenticated requests with 401 and customer role with 403', async () => {
    const unauth = await request(app)
      .post('/api/ai/product-draft')
      .send({ keywords: 'running shoes' });
    expect(unauth.status).toBe(401);

    const customer = await User.create({
      name: 'Customer',
      email: 'cust@example.com',
      password: 'Password1',
      role: 'customer'
    });
    const custToken = jwt.sign({ userId: String(customer._id) }, process.env.JWT_SECRET!);

    const forbidden = await request(app)
      .post('/api/ai/product-draft')
      .set('Authorization', `Bearer ${custToken}`)
      .send({ keywords: 'running shoes' });
    expect(forbidden.status).toBe(403);
  });

  it('validates input length and normalizes suggestedCategory against active categories', async () => {
    const vendor = await User.create({
      name: 'Vendor',
      email: 'vend@example.com',
      password: 'Password1',
      role: 'vendor'
    });
    await Category.create({
      name: 'Electronics',
      image: 'https://example.com/cat.png',
      isActive: true
    });
    const vendorToken = jwt.sign({ userId: String(vendor._id) }, process.env.JWT_SECRET!);

    const tooLong = await request(app)
      .post('/api/ai/product-draft')
      .set('Authorization', `Bearer ${vendorToken}`)
      .send({ keywords: 'a'.repeat(1001) });
    expect(tooLong.status).toBe(400);

    setAIProviderForTest({
      name: 'mock',
      supportsVision: false,
      embedText: jest.fn(),
      embedBatch: jest.fn(),
      generateText: jest.fn(),
      generateJSON: jest.fn().mockResolvedValue({
        title: 'Wireless Noise-Cancelling Headphones',
        shortDescription: 'Over-ear wireless headphones for daily listening.',
        description: 'Comfortable over-ear headphones with clear sound.',
        features: ['Wireless connectivity', 'Over-ear cushions', 'Foldable design'],
        tags: ['headphones', 'audio'],
        suggestedCategory: 'NonExistentCategory'
      }),
      streamText: jest.fn()
    } as unknown as AIProvider);

    const res = await request(app)
      .post('/api/ai/product-draft')
      .set('Authorization', `Bearer ${vendorToken}`)
      .send({ keywords: 'wireless headphones over-ear' });

    expect(res.status).toBe(200);
    expect(res.body.draft.title).toBe('Wireless Noise-Cancelling Headphones');
    expect(res.body.draft.suggestedCategory).toBeNull();
  });

  it('returns 503 graceful message when AI key is missing', async () => {
    process.env.AI_API_KEY = '';
    const vendor = await User.create({
      name: 'Vendor2',
      email: 'vend2@example.com',
      password: 'Password1',
      role: 'vendor'
    });
    const vendorToken = jwt.sign({ userId: String(vendor._id) }, process.env.JWT_SECRET!);

    const res = await request(app)
      .post('/api/ai/product-draft')
      .set('Authorization', `Bearer ${vendorToken}`)
      .send({ keywords: 'ceramic coffee mug' });

    expect(res.status).toBe(503);
    expect(res.body.message).toBeDefined();
  });
});
