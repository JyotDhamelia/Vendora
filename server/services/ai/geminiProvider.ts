import { GoogleGenAI, Content, Part } from '@google/genai';
import { z } from 'zod';
import { getAIConfig } from '../../config/aiConfig';
import { AIGenerateOptions, AIMessage, AIProvider, AIUnavailableError } from './types';

function isTransientError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status =
    (err as { status?: number; statusCode?: number }).status ??
    (err as { statusCode?: number }).statusCode;
  if (status === 429 || (typeof status === 'number' && status >= 500)) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return (
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('503') ||
    msg.includes('500')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(new AIUnavailableError('AI request timed out', 'AI_TIMEOUT'));
      }, timeoutMs);
    });
    return await Promise.race([fn(controller.signal), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (!isTransientError(err)) {
      if (err instanceof AIUnavailableError) throw err;
      throw new AIUnavailableError(
        err instanceof Error ? err.message : 'AI provider error',
        'AI_PROVIDER_ERROR'
      );
    }
    await sleep(400);
    try {
      return await fn();
    } catch (retryErr) {
      if (retryErr instanceof AIUnavailableError) throw retryErr;
      throw new AIUnavailableError(
        retryErr instanceof Error ? retryErr.message : 'AI provider error after retry',
        'AI_PROVIDER_RETRY_FAILED'
      );
    }
  }
}

function buildContents(messages: AIMessage[]): {
  systemInstruction?: string;
  contents: Content[];
} {
  const systemParts: string[] = [];
  const contents: Content[] = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      systemParts.push(msg.content);
      continue;
    }
    const parts: Part[] = [{ text: msg.content }];
    if (msg.image) {
      parts.push({
        inlineData: {
          data: msg.image.data.toString('base64'),
          mimeType: msg.image.mimeType
        }
      });
    }
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts
    });
  }

  return {
    systemInstruction: systemParts.length > 0 ? systemParts.join('\n\n') : undefined,
    contents
  };
}

function stripJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

export class GeminiProvider implements AIProvider {
  public readonly name = 'gemini';
  public readonly supportsVision = true;
  private readonly client: GoogleGenAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenAI({ apiKey });
  }

  async embedText(text: string): Promise<number[]> {
    const [embedding] = await this.embedBatch([text]);
    return embedding;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    const cfg = getAIConfig();
    const started = Date.now();

    const response = await withRetry(() =>
      withTimeout(
        (abortSignal) =>
          this.client.models.embedContent({
            model: cfg.embeddingModel,
            contents: texts,
            config: {
              outputDimensionality: cfg.embeddingDim,
              abortSignal
            }
          }),
        cfg.timeouts.embeddingMs
      )
    );

    const latencyMs = Date.now() - started;
    console.info(
      JSON.stringify({
        event: 'ai_call',
        provider: this.name,
        model: cfg.embeddingModel,
        operation: 'embedBatch',
        count: texts.length,
        latencyMs
      })
    );

    const vectors = (response.embeddings || []).map((e) => e.values || []);
    if (vectors.length !== texts.length || vectors.some((v) => v.length === 0)) {
      throw new AIUnavailableError(
        'Invalid embedding response from provider',
        'AI_INVALID_EMBEDDING'
      );
    }
    return vectors;
  }

  async generateText(messages: AIMessage[], options: AIGenerateOptions = {}): Promise<string> {
    const cfg = getAIConfig();
    const started = Date.now();
    const { systemInstruction, contents } = buildContents(messages);
    const mergedSystem = [options.systemInstruction, systemInstruction]
      .filter(Boolean)
      .join('\n\n');

    const response = await withRetry(() =>
      withTimeout(
        (abortSignal) =>
          this.client.models.generateContent({
            model: cfg.chatModel,
            contents,
            config: {
              ...(mergedSystem ? { systemInstruction: mergedSystem } : {}),
              temperature: options.temperature ?? 0.3,
              ...(options.maxOutputTokens ? { maxOutputTokens: options.maxOutputTokens } : {}),
              abortSignal
            }
          }),
        options.timeoutMs ?? cfg.timeouts.generationMs,
        options.signal
      )
    );

    const latencyMs = Date.now() - started;
    console.info(
      JSON.stringify({
        event: 'ai_call',
        provider: this.name,
        model: cfg.chatModel,
        operation: 'generateText',
        latencyMs,
        tokenUsage: response.usageMetadata?.totalTokenCount
      })
    );

    return response.text || '';
  }

  async generateJSON<T>(
    messages: AIMessage[],
    schema: z.ZodType<T, z.ZodTypeDef, unknown>,
    options: AIGenerateOptions = {}
  ): Promise<T> {
    const cfg = getAIConfig();
    const { systemInstruction, contents } = buildContents(messages);
    const mergedSystem = [options.systemInstruction, systemInstruction]
      .filter(Boolean)
      .join('\n\n');

    const attempt = async (extraCorrection?: string): Promise<T> => {
      const started = Date.now();
      const callContents = extraCorrection
        ? [...contents, { role: 'user', parts: [{ text: extraCorrection }] }]
        : contents;

      const response = await withRetry(() =>
        withTimeout(
          (abortSignal) =>
            this.client.models.generateContent({
              model: cfg.chatModel,
              contents: callContents,
              config: {
                ...(mergedSystem ? { systemInstruction: mergedSystem } : {}),
                responseMimeType: 'application/json',
                temperature: options.temperature ?? 0.2,
                ...(options.maxOutputTokens ? { maxOutputTokens: options.maxOutputTokens } : {}),
                abortSignal
              }
            }),
          options.timeoutMs ?? cfg.timeouts.generationMs,
          options.signal
        )
      );

      console.info(
        JSON.stringify({
          event: 'ai_call',
          provider: this.name,
          model: cfg.chatModel,
          operation: 'generateJSON',
          latencyMs: Date.now() - started,
          tokenUsage: response.usageMetadata?.totalTokenCount
        })
      );

      const rawText = stripJsonFences(response.text || '');
      const parsed = JSON.parse(rawText);
      return schema.parse(parsed);
    };

    try {
      return await attempt();
    } catch (firstErr) {
      if (firstErr instanceof AIUnavailableError) throw firstErr;
      try {
        return await attempt(
          'Your previous response was not valid JSON matching the required schema. Return ONLY valid JSON.'
        );
      } catch (secondErr) {
        if (secondErr instanceof AIUnavailableError) throw secondErr;
        throw new AIUnavailableError('AI returned invalid structured output', 'AI_INVALID_JSON');
      }
    }
  }

  async *streamText(messages: AIMessage[], options: AIGenerateOptions = {}): AsyncIterable<string> {
    const cfg = getAIConfig();
    const started = Date.now();
    const { systemInstruction, contents } = buildContents(messages);
    const mergedSystem = [options.systemInstruction, systemInstruction]
      .filter(Boolean)
      .join('\n\n');

    const stream = await withRetry(() =>
      withTimeout(
        (abortSignal) =>
          this.client.models.generateContentStream({
            model: cfg.chatModel,
            contents,
            config: {
              ...(mergedSystem ? { systemInstruction: mergedSystem } : {}),
              temperature: options.temperature ?? 0.4,
              ...(options.maxOutputTokens ? { maxOutputTokens: options.maxOutputTokens } : {}),
              abortSignal
            }
          }),
        options.timeoutMs ?? cfg.timeouts.generationMs,
        options.signal
      )
    );

    for await (const chunk of stream) {
      if (options.signal?.aborted) break;
      if (chunk.text) {
        yield chunk.text;
      }
    }

    console.info(
      JSON.stringify({
        event: 'ai_call',
        provider: this.name,
        model: cfg.chatModel,
        operation: 'streamText',
        latencyMs: Date.now() - started
      })
    );
  }
}
