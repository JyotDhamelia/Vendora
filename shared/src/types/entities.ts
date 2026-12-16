export type UserRole = 'customer' | 'vendor' | 'admin';

export interface UserAddress {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export interface AuthUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: UserAddress;
  secondaryEmail?: string;
  createdAt?: string;
  token: string;
}

export interface SocialMediaLink {
  platform: 'facebook' | 'twitter' | 'instagram' | 'linkedin' | '';
  url: string;
}

export interface Shop {
  _id: string;
  owner: string | { _id: string; name?: string; email?: string };
  shopName: string;
  description: string;
  businessAddress: string;
  phoneNumber: string;
  email: string;
  profilePicture?: string;
  socialMediaLinks?: SocialMediaLink[];
  isActive: boolean;
  rating: number;
  totalReviews: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  vendor: string | { _id: string; name?: string };
  shop: string | { _id: string; shopName?: string };
  isActive: boolean;
  rating?: number;
  totalReviews?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  image: string;
  description?: string;
  isActive: boolean;
}

export interface Banner {
  _id?: string;
  id?: string | number;
  title: string;
  description: string;
  image: string;
  link?: string;
  isActive?: boolean;
}

export interface CartItem {
  _id?: string;
  product: Product | string;
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface Cart {
  _id?: string;
  user: string;
  items: CartItem[];
  total: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface OrderItem {
  _id?: string;
  product: Product | string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  user: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  orderDate?: string;
  createdAt?: string;
  updatedAt?: string;
}
