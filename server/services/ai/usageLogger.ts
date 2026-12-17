import AiUsage, { AIFeatureName } from '../../models/AiUsage';

export async function logAiUsage(params: {
  userId?: string;
  feature: AIFeatureName;
  latencyMs: number;
  success: boolean;
  errorCode?: string;
}): Promise<void> {
  try {
    await AiUsage.create({
      userId: params.userId,
      feature: params.feature,
      latencyMs: params.latencyMs,
      success: params.success,
      errorCode: params.errorCode
    });
  } catch (err) {
    console.error('Failed to log AI usage:', err instanceof Error ? err.message : err);
  }
}

