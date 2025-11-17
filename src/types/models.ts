// src/types/models.ts - Same as admin-desktop

// --- From products_model.py ---
export interface ImageModel {
  product_item_number?: string;
  product_id?: string;
  image_url: string;
  image_metadata?: Record<string, any>;
  image_size?: [number, number]; // [width, height] in pixels
  image_priority: number;
  tag?: string; // Optional tag/category for the image (e.g., 'thumbnail', 'gallery', 'detail')
}

export type ProductType = "digital" | "physical" | "service";
export type ServiceBillingType = "one_time" | "recurring";

export interface ProductModel {
  id?: string;
  item_number?: string;
  name: string;
  description: string;
  price: number; // NonNegativeFloat (maps to base_price in backend)
  images: ImageModel[];
  category: string;
  subcategory?: string; // Optional subcategory associated with the category
  product_type?: ProductType; // "digital", "physical", or "service", default: "physical"
  digital_product_access_url?: string; // URL or path to access/download digital product
  service_billing_type?: ServiceBillingType; // "one_time" or "recurring" for service products
  stock: number; // ge=0 (computed from variants)
  sku?: string;
  created_at: string; // datetime
  modified_at?: string; // datetime
  metadata?: Record<string, any>;
  dimensions?: Record<string, any>;
  weight?: number;
  package_dimensions?: Record<string, any>;
  materials?: string[];
  manufacturer?: string;
  // Product status
  is_active?: boolean; // default: true
  // Denormalized fields (computed from variants, but can be manually set)
  options?: Record<string, string[]>; // {"Size": ["S", "M", "L"], "Color": ["Red", "Blue"]}
  available_colors?: string[];
  available_sizes?: string[];
  search_keywords?: string[];
  // Merchandising (Phase 5)
  upsell_product_ids?: string[];
  cross_sell_product_ids?: string[];
  related_product_ids?: string[];
  // Bundles (Phase 5)
  is_bundle?: boolean; // default: false
  bundle_components?: Array<{ variantId: string; quantity: number }>;
}

// --- From users_model.py ---
export interface OrderInfo {
  order_id: string;
  items: Array<Record<string, any>>;
  total: number;
  date_purchased: string; // datetime
  tracking_info?: Record<string, any>;
}

export type UserRole = "admin" | "staff" | "customer";

export interface UserModel {
  id?: string;
  email: string;
  hashed_password?: string;
  first_name?: string;
  last_name?: string;
  address?: AddressModel;
  phone_number?: string;
  card_last4?: string;
  orders: OrderInfo[];
  role: UserRole;
  is_admin: boolean;
  email_unsubscribed?: boolean; // Email marketing unsubscribe status
  email_unsubscribed_at?: string; // datetime
  created_at: string; // datetime
  updated_at?: string; // datetime
}

// --- From orders_model.py ---
export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "payment_failed" | "refunded" | "partially_refunded" | "disputed";

export interface OrderItemModel {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface ShippingAddressModel {
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface OrderModel {
  id?: string;
  user_id: string;
  items: OrderItemModel[];
  total_price: number;
  status: OrderStatus;
  shipping_address: ShippingAddressModel;
  selected_rate?: Record<string, any> | null;
  shipment_id?: string | null;
  tracking_code?: string | null;
  label_url?: string | null;
  created_at: string; // datetime
  updated_at: string; // datetime
}

// --- From email_registration_model.py ---
export interface EmailRegistrationModel {
  id?: string; // Document ID from Firestore
  email: string;
  registered_at: string; // datetime
  source?: string;
  is_active: boolean;
  unsubscribed?: boolean;
  unsubscribed_at?: string; // datetime
}

export interface CategoryModel {
  id?: string;
  name: string;
  slug?: string; // URL-friendly identifier (e.g., "electronics-accessories") - optional for auto-generated categories
  description?: string;
  image_url?: string;
  parent_id?: string | null; // For hierarchical categories
  product_count?: number; // Calculated field for admin dashboard - number of products in this category
  created_at?: string; // datetime - optional for auto-generated categories
  is_active?: boolean;
}

export interface AttributeValue {
  id: string;
  value: string; // e.g., "Red", "Small", "Cotton"
  slug: string; // e.g., "red", "small", "cotton"
  metadata?: Record<string, any>; // e.g., hex code for color
}

export interface AttributeModel {
  id?: string;
  name: string; // e.g., "Color", "Size"
  type: 'select' | 'radio' | 'text' | 'boolean'; // How this attribute is used in a product form
  description: string;
  is_variant: boolean; // Does this attribute create a distinct product SKU? (e.g., Size, Color)
  values: AttributeValue[]; // The list of possible values
  created_at: string; // datetime
}

export interface AddressModel {
    name: string;
    street1: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string; // default "US"
    phone?: string;
    email?: string;
}

export interface ParcelModel {
    length: number;
    width: number;
    height: number;
    weight: number;
}

export interface RateModel {
    id: string;
    service: string;
    carrier: string;
    rate: number;
    currency: string; // default "USD"
    delivery_days?: number;
    delivery_date?: string;
}

export interface ShipmentModel {
    id?: string;
    to_address: AddressModel;
    from_address: AddressModel;
    parcel: ParcelModel;
    rates: Array<Record<string, any>>; // Use Array<Record<string, any>> for flexibility
    selected_rate?: Record<string, any>;
    tracking_code?: string;
    status?: string;
    created_at: string; // datetime
}


// --- Union type for records that can be edited in the left panel ---
export type EditableRecord = ProductModel | UserModel | OrderModel | EmailRegistrationModel | CategoryModel | null;

