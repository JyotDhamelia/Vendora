import { z } from 'zod';

export const ProductFormSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required'),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  category: z.string().trim().min(1, 'Category is required'),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
  isActive: z.coerce.boolean().optional()
});

export type ProductFormInput = z.infer<typeof ProductFormSchema>;
