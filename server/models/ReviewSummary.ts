import mongoose, { Document, Schema } from 'mongoose';

export interface IReviewSummary extends Document {
  productId: mongoose.Types.ObjectId;
  summary: string;
  pros: string[];
  cons: string[];
  sentiment: 'positive' | 'mixed' | 'negative';
  reviewCount: number;
  reviewsHash: string;
  generatedAt: Date;
  modelName: string;
  isGenerating: boolean;
  generatingStartedAt?: Date;
}

const reviewSummarySchema = new Schema<IReviewSummary>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, unique: true },
    summary: { type: String, default: '' },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
    sentiment: {
      type: String,
      enum: ['positive', 'mixed', 'negative'],
      default: 'mixed'
    },
    reviewCount: { type: Number, default: 0 },
    reviewsHash: { type: String, default: '' },
    generatedAt: { type: Date, default: () => new Date(0) },
    modelName: { type: String, default: '' },
    isGenerating: { type: Boolean, default: false },
    generatingStartedAt: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model<IReviewSummary>('ReviewSummary', reviewSummarySchema);

