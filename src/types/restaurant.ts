export type Language = 'ar' | 'fr' | 'en';

export interface TrilingualText {
  ar: string;
  fr: string;
  en: string;
}

export interface ProductVariant {
  id: string;
  name: TrilingualText;
  priceDelta: number;
}

export interface ProductExtra {
  id: string;
  name: TrilingualText;
  price: number;
  type: 'extra' | 'sauce';
}

export interface RestaurantSettings {
  id: string;
  restaurantName: string;
  tagline: TrilingualText;
  welcomeMessage: TrilingualText;
  address: string;
  city: string;
  country: string;
  phoneNumber: string;
  whatsappNumber: string;
  openingHours: TrilingualText;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  deliveryEnabled: boolean;
  dineInEnabled: boolean;
  takeawayEnabled: boolean;
  currency: string;
  defaultLanguage: Language;
  logoUrl: string;
  coverImageUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  demoModeActive: boolean;
  seededAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  slug: string;
  name: TrilingualText;
  description: TrilingualText;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  categoryId: string;
  slug: string;
  name: TrilingualText;
  description: TrilingualText;
  imageUrl: string;
  galleryUrls: string[];
  price: number;
  discountPrice: number | null;
  prepTimeMinutes: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  spicyLevel: number; // 0 to 3
  variants: ProductVariant[];
  extras: ProductExtra[];
  displayOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Promotion {
  id: string;
  title: TrilingualText;
  subtitle: TrilingualText;
  badgeText: TrilingualText;
  discountPercent: number;
  isActive: boolean;
  productId: string | null;
  startsAt?: unknown;
  endsAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type QRType = 'restaurant' | 'table' | 'takeaway';

export interface DiningTable {
  id: string;
  code: string;
  label: TrilingualText;
  zone: string;
  seats: number;
  qrType: QRType;
  targetPath: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type OrderType = 'dine_in' | 'takeaway' | 'delivery';
export type OrderStatusValue =
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export interface OrderItemExtra {
  id: string;
  name: string;
  price: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  variantId?: string;
  variantName?: string;
  extras: OrderItemExtra[];
  notes?: string;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  orderType: OrderType;
  tableCode: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  notes: string;
  language: Language;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatusValue;
  channel: 'web' | 'whatsapp';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderStatusDoc {
  id: string;
  orderNumber: string;
  orderType: OrderType;
  tableCode: string;
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  prepTimeMinutes: number;
  status: OrderStatusValue;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminActor {
  uid: string;
  email: string;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'manager';
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  summary: string;
  createdAt?: unknown;
}

export interface CartItem {
  cartKey: string;
  product: Product;
  quantity: number;
  variant?: ProductVariant;
  selectedExtras: ProductExtra[];
  instructions: string;
}
