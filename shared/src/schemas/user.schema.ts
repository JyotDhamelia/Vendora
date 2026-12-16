import { z } from 'zod';

export const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phone: z.string().trim().optional(),
  secondaryEmail: z
    .string()
    .trim()
    .email('Invalid secondary email format')
    .or(z.literal(''))
    .optional(),
  address: z
    .object({
      street: z.string().trim().optional(),
      city: z.string().trim().optional(),
      state: z.string().trim().optional(),
      zipCode: z.string().trim().optional(),
      country: z.string().trim().optional()
    })
    .optional()
});

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
