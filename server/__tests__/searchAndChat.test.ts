import mongoose from 'mongoose';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app';
import User from '../models/User';
import Shop from '../models/Shop';
import Product from '../models/Product';
import { AIProvider, setAIProviderForTest } from '../services/ai';
import { invalidateVectorCache } from '../services/ai/embeddingService';

describe('F1: Semantic Search & RAG Chat', () => {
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
    await Promise.all([User.deleteMany({}), Shop.deleteMany({}), Product.deleteMany({})]);
    invalidateVectorCache();
    process.env = {
      ...originalEnv,
      JWT_SECRET: 'test-jwt-secret',
      AI_ENABLED: 'true',
      AI_SEARCH_ENABLED: 'true',
      AI_API_KEY: 'test-key',
      AI_VECTOR_BACKEND: 'memory'
    };
    setAIProviderForTest(null);
  });

  async function seedCatalog() {
    const vendor = await User.create({
      name: 'Vendor',
      email: 'v@example.com',
      password: 'Password1',
      role: 'vendor'
    });
    const buyer = await User.create({
      name: 'Buyer',
      email: 'b@example.com',
      password: 'Password1',
      role: 'customer'
    });
    const shop = await Shop.create({
      owner: vendor._id,
      shopName: 'Gear Hub',
      description: 'Outdoor and kitchen gear',
      businessAddress: '10 Main St',
      phoneNumber: '9876543210',
      email: 'gear@example.com'
    });

    const p1 = await Product.create({
      name: 'ThermoFlask Steel Tumbler',
      description: 'Double-walled insulated vessel for hot beverages',
      price: 1200,
      category: 'Home & Kitchen',
      image: 'https://res.cloudinary.com/demo/image/upload/t.jpg',
      stock: 15,
      vendor: vendor._id,
      shop: shop._id,
      isActive: true,
      embedding: [1, 0, 0]
    });

    const p2 = await Product.create({
      name: 'Luxury Espresso Machine',
      description: 'High-end coffee maker',
      price: 15000,
      category: 'Home & Kitchen',
      image: 'https://res.cloudinary.com/demo/image/upload/e.jpg',
      stock: 5,
      vendor: vendor._id,
      shop: shop._id,
      isActive: true,
      embedding: [0.9, 0.1, 0]
    });

    return { buyer, p1, p2 };
  }

  it('extracts price constraint, ranks by vector similarity, and never returns embeddings', async () => {
    const { p1 } = await seedCatalog();
    setAIProviderForTest({
      name: 'mock',
      supportsVision: false,
      embedText: jest.fn().mockResolvedValue([1, 0, 0]),
      embedBatch: jest.fn(),
      generateText: jest.fn(),
      generateJSON: jest.fn(),
      streamText: jest.fn()
    } as unknown as AIProvider);

    const res = await request(app)
      .get('/api/ai/search')
      .query({ q: 'something to keep my coffee hot under 2000' });

    expect(res.status).toBe(200);
    expect(res.body.mode).toBe('ai');
    expect(res.body.appliedFilters.maxPrice).toBe(2000);
    expect(res.body.products).toHaveLength(1);
    expect(res.body.products[0]._id).toBe(String(p1._id));
    expect(res.body.products[0].embedding).toBeUndefined();
  });

  it('falls back to keyword search when AI key is removed', async () => {
    await seedCatalog();
    process.env.AI_API_KEY = '';

    const res = await request(app).get('/api/ai/search').query({ q: 'ThermoFlask' });
    expect(res.status).toBe(200);
    expect(res.body.mode).toBe('keyword');
    expect(res.body.products.length).toBeGreaterThanOrEqual(1);
    expect(res.body.products[0].embedding).toBeUndefined();
  });

  it('requires authentication for POST /api/ai/chat and streams SSE with retrieved products only', async () => {
    const { buyer, p1 } = await seedCatalog();

    const unauth = await request(app).post('/api/ai/chat').send({ message: 'keep coffee hot' });
    expect(unauth.status).toBe(401);

    setAIProviderForTest({
      name: 'mock',
      supportsVision: false,
      embedText: jest.fn().mockResolvedValue([1, 0, 0]),
      embedBatch: jest.fn(),
      generateText: jest.fn(),
      generateJSON: jest.fn(),
      streamText: async function* () {
        yield 'Check out the ThermoFlask Steel Tumbler ';
        yield 'for ₹1200!';
      }
    } as unknown as AIProvider);

    const token = jwt.sign({ userId: String(buyer._id) }, process.env.JWT_SECRET!);
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'keep my coffee hot under 2000', history: [] });

    expect(res.status).toBe(200);
    expect(res.text).toContain('event: chunk');
    expect(res.text).toContain('ThermoFlask Steel Tumbler');
    expect(res.text).toContain('event: products');
    expect(res.text).toContain(String(p1._id));
  });
});

