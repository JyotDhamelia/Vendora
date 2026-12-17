import { z } from 'zod';
import { GeminiProvider } from '../services/ai/geminiProvider';
import { AIUnavailableError, getAIProvider, setAIProviderForTest } from '../services/ai';

const mockGenerateContent = jest.fn();
const mockGenerateContentStream = jest.fn();
const mockEmbedContent = jest.fn();

jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({
    models: {
      generateContent: mockGenerateContent,
      generateContentStream: mockGenerateContentStream,
      embedContent: mockEmbedContent
    }
  }))
}));

describe('AI Service Layer (GeminiProvider & factory)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    setAIProviderForTest(null);
    process.env = {
      ...originalEnv,
      AI_ENABLED: 'true',
      AI_PROVIDER: 'gemini',
      AI_API_KEY: 'test-key-123',
      AI_GENERATION_TIMEOUT_MS: '500',
      AI_EMBEDDING_TIMEOUT_MS: '500'
    };
  });

  afterAll(() => {
    process.env = originalEnv;
    setAIProviderForTest(null);
  });

  it('throws AIUnavailableError when AI_ENABLED is false', () => {
    process.env.AI_ENABLED = 'false';
    expect(() => getAIProvider()).toThrow(AIUnavailableError);
  });

  it('throws AIUnavailableError when AI_API_KEY is missing', () => {
    process.env.AI_API_KEY = '';
    expect(() => getAIProvider()).toThrow(AIUnavailableError);
  });

  it('validates structured JSON output with Zod', async () => {
    const provider = new GeminiProvider('test-key');
    const schema = z.object({ answer: z.string(), count: z.number() });

    mockGenerateContent.mockResolvedValueOnce({
      text: JSON.stringify({ answer: 'ok', count: 3 }),
      usageMetadata: { totalTokenCount: 42 }
    });

    const result = await provider.generateJSON([{ role: 'user', content: 'hi' }], schema);
    expect(result).toEqual({ answer: 'ok', count: 3 });
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
  });

  it('retries once on invalid JSON and succeeds on second attempt', async () => {
    const provider = new GeminiProvider('test-key');
    const schema = z.object({ ok: z.boolean() });

    mockGenerateContent
      .mockResolvedValueOnce({ text: 'not-valid-json' })
      .mockResolvedValueOnce({ text: '{"ok": true}' });

    const result = await provider.generateJSON([{ role: 'user', content: 'hi' }], schema);
    expect(result).toEqual({ ok: true });
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
  });

  it('throws AIUnavailableError if JSON remains invalid after retry', async () => {
    const provider = new GeminiProvider('test-key');
    const schema = z.object({ ok: z.boolean() });

    mockGenerateContent
      .mockResolvedValueOnce({ text: 'bad' })
      .mockResolvedValueOnce({ text: 'still bad' });

    await expect(provider.generateJSON([{ role: 'user', content: 'hi' }], schema)).rejects.toThrow(
      AIUnavailableError
    );
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
  });

  it('retries once on transient 429 error and succeeds', async () => {
    const provider = new GeminiProvider('test-key');

    mockGenerateContent
      .mockRejectedValueOnce(Object.assign(new Error('429 Too Many Requests'), { status: 429 }))
      .mockResolvedValueOnce({ text: 'Recovered response' });

    const text = await provider.generateText([{ role: 'user', content: 'hello' }]);
    expect(text).toBe('Recovered response');
    expect(mockGenerateContent).toHaveBeenCalledTimes(2);
  });

  it('maps timeout to AIUnavailableError', async () => {
    const provider = new GeminiProvider('test-key');
    process.env.AI_GENERATION_TIMEOUT_MS = '30';

    mockGenerateContent.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ text: 'late' }), 200))
    );

    await expect(provider.generateText([{ role: 'user', content: 'slow' }])).rejects.toThrow(
      AIUnavailableError
    );
  });

  it('returns embeddings from embedBatch', async () => {
    const provider = new GeminiProvider('test-key');
    mockEmbedContent.mockResolvedValueOnce({
      embeddings: [{ values: [0.1, 0.2] }, { values: [0.3, 0.4] }]
    });

    const vectors = await provider.embedBatch(['a', 'b']);
    expect(vectors).toEqual([
      [0.1, 0.2],
      [0.3, 0.4]
    ]);
  });
});

