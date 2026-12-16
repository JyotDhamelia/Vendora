import mongoose, { Document, Schema } from 'mongoose';

export interface IShopRating extends Document {
  shop: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  rating: number;
  reviewText: string;
  userName: string;
}

const shopRatingSchema = new Schema<IShopRating>(
  {
    shop: { type: Schema.Types.ObjectId, ref: 'Shop', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    reviewText: { type: String, trim: true, maxlength: 500, default: '' },
    userName: { type: String, required: true }
  },
  { timestamps: true }
);

shopRatingSchema.index({ shop: 1, user: 1 }, { unique: true });

export default mongoose.model<IShopRating>('ShopRating', shopRatingSchema);
