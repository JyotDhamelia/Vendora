import mongoose, { Document, Schema } from 'mongoose';

export type AIFeatureName =
  | 'search'
  | 'chat'
  | 'review_summary'
  | 'product_draft'
  | 'vendor_analytics';

export interface IAiUsage extends Document {
  userId?: string;
  feature: AIFeatureName;
  timestamp: Date;
  latencyMs: number;
  success: boolean;
  errorCode?: string;
}

const aiUsageSchema = new Schema<IAiUsage>({
  userId: { type: String, index: true },
  feature: {
    type: String,
    enum: ['search', 'chat', 'review_summary', 'product_draft', 'vendor_analytics'],
    required: true,
    index: true
  },
  timestamp: { type: Date, default: Date.now },
  latencyMs: { type: Number, required: true, min: 0 },
  success: { type: Boolean, required: true },
  errorCode: { type: String }
});

// 30-day TTL index for automatic cleanup
aiUsageSchema.index({ timestamp: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export default mongoose.model<IAiUsage>('AiUsage', aiUsageSchema);

