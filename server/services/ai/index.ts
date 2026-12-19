import { getAIConfig } from '../../config/aiConfig';
import { GeminiProvider } from './geminiProvider';
import { AIProvider, AIUnavailableError } from './types';

let testProviderOverride: AIProvider | null = null;
let cachedProvider: { key: string; instance: AIProvider } | null = null;

export function setAIProviderForTest(provider: AIProvider | null): void {
  testProviderOverride = provider;
}

export function getAIProvider(): AIProvider {
  if (testProviderOverride) {
    return testProviderOverride;
  }

  const cfg = getAIConfig();
  if (!cfg.enabled) {
    throw new AIUnavailableError('AI features are disabled', 'AI_DISABLED');
  }
  if (!cfg.apiKey) {
    throw new AIUnavailableError('AI API key is not configured', 'AI_KEY_MISSING');
  }

  if (cfg.provider === 'gemini') {
    if (!cachedProvider || cachedProvider.key !== cfg.apiKey) {
      cachedProvider = {
        key: cfg.apiKey,
        instance: new GeminiProvider(cfg.apiKey)
      };
    }
    return cachedProvider.instance;
  }

  throw new AIUnavailableError(
    `Unsupported AI provider: ${cfg.provider}`,
    'AI_UNSUPPORTED_PROVIDER'
  );
}

export * from './types';
