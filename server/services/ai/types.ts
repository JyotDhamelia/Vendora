import { z } from 'zod';

export interface AIImageInput {
  data: Buffer;
  mimeType: string;
}

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  image?: AIImageInput;
}

export interface AIGenerateOptions {
  systemInstruction?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface AIProvider {
  readonly name: string;
  readonly supportsVision: boolean;
  embedText(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
  generateText(messages: AIMessage[], options?: AIGenerateOptions): Promise<string>;
  generateJSON<T>(
    messages: AIMessage[],
    schema: z.ZodType<T, z.ZodTypeDef, unknown>,
    options?: AIGenerateOptions
  ): Promise<T>;
  streamText(messages: AIMessage[], options?: AIGenerateOptions): AsyncIterable<string>;
}

export class AIUnavailableError extends Error {
  public readonly statusCode = 503;
  public readonly code: string;

  constructor(message = 'AI service is currently unavailable', code = 'AI_UNAVAILABLE') {
    super(message);
    this.name = 'AIUnavailableError';
    this.code = code;
  }
}

export class AIRateLimitError extends Error {
  public readonly statusCode = 429;
  public readonly retryAfterSeconds: number;

  constructor(message = 'AI rate limit exceeded', retryAfterSeconds = 60) {
    super(message);
    this.name = 'AIRateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

