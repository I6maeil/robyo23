export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface StoreSettings {
  id: number;
  store_name: string;
  announcement_text: string;
  shipping_fee_dh: number;
  free_shipping_threshold_dh: number;
  contact_phone: string;
  contact_email: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_promo: boolean;
  is_active: boolean;
}

export interface CategoryWithChildren extends Category {
  children: Category[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  color_name: string | null;
  url: string;
  storage_path: string | null;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string | null;
  size: string;
  color_name: string;
  color_hex: string;
  stock: number;
  price_override_dh: number | null;
  is_active: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  category?: Pick<Category, 'id' | 'name' | 'slug' | 'parent_id'> | null;
  name: string;
  slug: string;
  description: string | null;
  material: string | null;
  brand: string;
  base_price_dh: number;
  discount_percent: number;
  sale_price_dh: number;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_active: boolean;
  is_placeholder: boolean;
  created_at: string;
  images: ProductImage[];
  variants: ProductVariant[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  product_image_url: string | null;
  size: string;
  color_name: string;
  original_price_dh: number;
  discount_percent: number;
  unit_price_dh: number;
  quantity: number;
  line_total_dh: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_city: string;
  customer_address: string;
  notes: string | null;
  payment_method: 'cod';
  status: OrderStatus;
  subtotal_dh: number;
  shipping_dh: number;
  total_dh: number;
  created_at: string;
  items?: OrderItem[];
}

export interface CartItem {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  size: string;
  colorName: string;
  colorHex: string;
  unitPriceDh: number;
  originalPriceDh: number;
  discountPercent: number;
  quantity: number;
  stock: number;
  imageUrl: string;
}

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'discount';

export interface ProductQueryFilters {
  categorySlug?: string;
  search?: string;
  sizes?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  promoOnly?: boolean;
  sort?: SortOption;
  page?: number;
  pageSize?: number;
}

export interface ProductQueryResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  priceBounds: { min: number; max: number };
  usingPlaceholderData: boolean;
}
