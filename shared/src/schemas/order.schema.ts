import { z } from 'zod';

export const OrderStatusEnum = z.enum([
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
]);

export const OrderItemInputSchema = z.object({
  product: z.string().trim().min(1, 'Product ID is required'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  price: z.coerce.number().nonnegative('Price cannot be negative')
});

export const CreateOrderSchema = z.object({
  items: z.array(OrderItemInputSchema).min(1, 'Order must contain at least one item'),
  shippingAddress: z.string().trim().min(5, 'Shipping address is required'),
  paymentMethod: z.string().trim().min(1, 'Payment method is required'),
  totalAmount: z.coerce.number().positive('Total amount must be greater than 0')
});

export const UpdateOrderStatusSchema = z.object({
  status: OrderStatusEnum
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;
