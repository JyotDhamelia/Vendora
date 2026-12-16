import { z } from 'zod';

export const SocialMediaLinkSchema = z.object({
  platform: z.string().trim(),
  url: z.string().trim().default('')
});

export const ShopFormSchema = z.object({
  shopName: z.string().trim().min(3, 'Shop name must be at least 3 characters long'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters long'),
  businessAddress: z.string().trim().min(5, 'Business address is required'),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  email: z.string().trim().email('Please enter a valid email address')
});

export const ShopRatingSchema = z.object({
  rating: z.coerce.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  comment: z.string().trim().max(500, 'Comment cannot exceed 500 characters').optional()
});

export type ShopFormInput = z.infer<typeof ShopFormSchema>;
export type ShopRatingInput = z.infer<typeof ShopRatingSchema>;
