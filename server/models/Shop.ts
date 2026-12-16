import mongoose, { Document, Schema } from 'mongoose';

export interface ISocialMediaLink {
  platform: string;
  url: string;
}

export interface IShop extends Document {
  owner: mongoose.Types.ObjectId;
  shopName: string;
  description: string;
  businessAddress: string;
  phoneNumber: string;
  email: string;
  profilePicture: string;
  socialMediaLinks: ISocialMediaLink[];
  isActive: boolean;
  rating: number;
  totalReviews: number;
}

const shopSchema = new Schema<IShop>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    shopName: {
      type: String,
      required: [true, 'Shop name is required'],
      trim: true,
      minlength: [3, 'Shop name must be at least 3 characters long']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long']
    },
    businessAddress: {
      type: String,
      required: [true, 'Business address is required'],
      trim: true
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^\d{10}$/, 'Phone number must be exactly 10 digits']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email']
    },
    profilePicture: {
      type: String,
      default: '/uploads/shops/default-shop.png'
    },
    socialMediaLinks: {
      type: [
        {
          platform: {
            type: String,
            required: true,
            enum: [
              'facebook',
              'twitter',
              'instagram',
              'linkedin',
              'Facebook',
              'Twitter',
              'Instagram',
              'LinkedIn',
              ''
            ],
            set: (value: string) => (value ? value.toLowerCase() : '')
          },
          url: { type: String, default: '' }
        }
      ],
      default: []
    },
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 }
  },
  { timestamps: true }
);

shopSchema.index({ owner: 1 });
shopSchema.index({ shopName: 'text', description: 'text' });

export default mongoose.model<IShop>('Shop', shopSchema);
