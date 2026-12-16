import { z } from 'zod';

export const AddToCartSchema = z.object({
  productId: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').default(1)
});

export const UpdateCartQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1')
});

export type AddToCartInput = z.infer<typeof AddToCartSchema>;
export type UpdateCartQuantityInput = z.infer<typeof UpdateCartQuantitySchema>;
