export enum ProductType {
  ACCOUNT = 'Account',
  CURRENCY = 'Currency',
  ITEM = 'Item',
  DLC = 'DLC',
  SUBSCRIPTION = 'Subscription',
  TOPUP = 'Top-Up',
  BOOSTING = 'Boosting',
  KEY = 'Key'
}

export enum DeliveryMethod {
  INSTANT = 'Instant',
  MANUAL = 'Manual',
  SERVICE = 'Service' // Requires coordination
}

export enum OrderStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  image: string;
  category: string; // e.g., "Valorant", "WoW", "Netflix"
  type: ProductType;
  deliveryMethod: DeliveryMethod;
  stock: number;
  featured?: boolean;
  subscriptionDurationDays?: number; // Only for subscriptions
}

export interface Category {
  id: string;
  name: string;
  image: string;
  slug: string;
}

export interface StoreSettings {
  stripePublicKey: string;
  stripeSecretKey: string;
  siteName: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  balance: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  date: string;
  paymentMethod: string;
}

export interface AdminAlert {
  id: string;
  userId: string; // Specific user or 'all'
  message: string;
  date: string;
  isRead: boolean;
  type: 'info' | 'warning' | 'success';
}

export interface Subscription {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
}