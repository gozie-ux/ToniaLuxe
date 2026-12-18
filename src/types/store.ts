export type ProductCategory = 'extrait' | 'oud' | 'floral' | 'sets';

export interface ProductSizeOption {
  label: string;
  volumeMl: number;
  price: number;
  compareAtPrice?: number;
}

export interface FragranceNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  categoryLabel: string;
  concentration: string;
  description: string;
  image: string;
  imagePosition?: string;
  imageFilter?: string;
  featured: boolean;
  isNew?: boolean;
  isLimited?: boolean;
  onSale?: boolean;
  stock: number;
  longevity: string;
  projection: string;
  season: string;
  notes: FragranceNotes;
  sizes: ProductSizeOption[];
  defaultSizeIndex: number;
}

export interface CartItem {
  itemKey: string;
  productId: string;
  title: string;
  size: string;
  unitPrice: number;
  quantity: number;
  image: string;
  updatedAt?: unknown;
}

export type DeliveryMethod = 'express_lagos' | 'standard_nationwide' | 'boutique_pickup';
export type PaymentMethod = 'card_demo' | 'bank_transfer' | 'pay_on_delivery';
export type PaymentStatus = 'pending_verification' | 'authorized_demo' | 'paid';
export type OrderStatus = 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  size: string;
  unitPrice: number;
  quantity: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  promoCode?: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  defaultAddress?: string;
  city?: string;
  state?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
