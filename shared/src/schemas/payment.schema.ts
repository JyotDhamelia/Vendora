import { z } from 'zod';

export const CreatePaymentOrderSchema = z.object({
  amount: z.coerce.number().positive('Invalid amount'),
  currency: z.string().trim().default('INR'),
  orderId: z.string().trim().optional()
});

export const VerifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(1, 'Missing razorpay_order_id'),
  razorpay_payment_id: z.string().trim().min(1, 'Missing razorpay_payment_id'),
  razorpay_signature: z.string().trim().min(1, 'Missing razorpay_signature'),
  orderId: z.string().trim().optional()
});

export type CreatePaymentOrderInput = z.infer<typeof CreatePaymentOrderSchema>;
export type VerifyPaymentInput = z.infer<typeof VerifyPaymentSchema>;
