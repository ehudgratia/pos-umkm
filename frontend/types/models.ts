// Bentuk JSON mengikuti struct Go di backend. Decimal (harga, total) dikirim sebagai string.
export type Business = {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string | null;
};

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  businesses?: Business[];
};

export type Category = {
  id: number;
  business_id: number;
  name: string;
  created_at: string;
};

export type Stock = { id: number; product_variant_id: number; qty: number };

export type ProductVariant = {
  id: number;
  product_id: number;
  name: string;
  price: string;
  is_active: boolean;
  stock?: Stock | null;
};

export type Product = {
  id: number;
  business_id: number;
  category_id: number | null;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  variants?: ProductVariant[];
};

export type OrderStatus = "completed" | "cancelled";

export type OrderItem = {
  id: number;
  order_id: number;
  product_variant_id: number;
  product_name: string;
  variant_name: string;
  price: string;
  qty: number;
};

export type Order = {
  id: number;
  business_id: number;
  total: string;
  status: OrderStatus;
  created_at: string;
  items?: OrderItem[];
};

export type DailySalesFigure = {
  day: string;
  day_of_week: number;
  total: string;
  order_count: number;
};

export type DashboardStats = {
  total_products_sold: number;
  daily_sales: DailySalesFigure[];
};
