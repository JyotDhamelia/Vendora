import request from 'supertest';
import { createApp } from '../app';

describe('Health and AI Status Endpoints', () => {
  const originalEnv = process.env;
  const app = createApp();

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('GET /health returns 200 ok with uptime', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.uptime).toBe('number');
  });

  it('GET /api/ai/status reflects AI_ENABLED and AI_API_KEY', async () => {
    process.env.AI_ENABLED = 'true';
    process.env.AI_API_KEY = 'dummy-key';
    const enabledRes = await request(app).get('/api/ai/status');
    expect(enabledRes.status).toBe(200);
    expect(enabledRes.body).toEqual({
      enabled: true,
      search: true,
      reviewSummary: true,
      description: true,
      analytics: true
    });

    process.env.AI_ENABLED = 'false';
    const disabledRes = await request(app).get('/api/ai/status');
    expect(disabledRes.status).toBe(200);
    expect(disabledRes.body.enabled).toBe(false);
    expect(disabledRes.body.search).toBe(false);
  });
});

