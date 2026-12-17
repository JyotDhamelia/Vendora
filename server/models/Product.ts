import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  vendor: mongoose.Types.ObjectId;
  shop: mongoose.Types.ObjectId;
  isActive: boolean;
  embedding?: number[];
  embeddingTextHash?: string;
  embeddingModel?: string;
  embeddingUpdatedAt?: Date;
  embeddingPendingRetry?: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    vendor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
    isActive: { type: Boolean, default: true },
    embedding: { type: [Number], select: false },
    embeddingTextHash: { type: String },
    embeddingModel: { type: String },
    embeddingUpdatedAt: { type: Date },
    embeddingPendingRetry: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

export default mongoose.model<IProduct>('Product', productSchema);
