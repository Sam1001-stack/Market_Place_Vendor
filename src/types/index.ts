export type ProductStatus = "active" | "draft" | "archived" | "out_of_stock";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";
export type PaymentStatus = "paid" | "pending" | "failed" | "refunded" | "partial";
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "reserved";
export type ShipmentStatus =
  | "pending"
  | "picked_up"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "failed"
  | "returned";
export type DiscountType = "percentage" | "fixed" | "bogo";
export type CouponStatus = "active" | "scheduled" | "expired" | "disabled";
export type SettlementStatus = "pending" | "processing" | "paid" | "failed";

export interface Vendor {
  id: string;
  storeName: string;
  email: string;
  phone: string;
  logo?: string;
  banner?: string;
  description?: string;
  verified: boolean;
  rating: number;
  joinedAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  sku: string;
  price: number;
  discountPrice?: number;
  tax: number;
  stock: number;
  reserved: number;
  sold: number;
  warehouse: string;
  status: ProductStatus;
  rating: number;
  reviewCount: number;
  images: string[];
  weight: number;
  dimensions: { length: number; width: number; height: number };
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  available: number;
  reserved: number;
  sold: number;
  status: StockStatus;
  warehouse: string;
  lastUpdated: string;
  image?: string;
}

export interface InventoryHistory {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  change: number;
  type: "restock" | "sale" | "adjustment" | "return" | "reserved";
  note: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  price: number;
  image?: string;
}

export interface Address {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus | string;
  label: string;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  items: OrderItem[];
  amount: number;
  shippingFee: number;
  tax: number;
  discount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  shippingAddress: Address;
  paymentMethod: string;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  id: string;
  orderId: string;
  orderNumber: string;
  trackingNumber: string;
  courier: string;
  status: ShipmentStatus;
  customerName: string;
  destination: string;
  estimatedDelivery: string;
  shippedAt?: string;
  deliveredAt?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  orders: number;
  totalSpent: number;
  lastOrderAt: string;
  rating?: number;
  avatar?: string;
}

export interface Discount {
  id: string;
  name: string;
  type: DiscountType;
  value: number;
  products: string[];
  startDate: string;
  endDate: string;
  status: CouponStatus;
  usageCount: number;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  type: DiscountType;
  value: number;
  minOrder: number;
  maxUses: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  status: CouponStatus;
}

export interface Transaction {
  id: string;
  type: "sale" | "refund" | "commission" | "payout" | "adjustment";
  description: string;
  amount: number;
  status: SettlementStatus;
  orderId?: string;
  createdAt: string;
}

export interface EarningsSummary {
  totalEarnings: number;
  availableBalance: number;
  pendingSettlements: number;
  commissionDeductions: number;
  thisMonth: number;
  lastMonth: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface DashboardKPI {
  totalRevenue: number;
  revenueChange: number;
  totalOrders: number;
  ordersChange: number;
  pendingOrders: number;
  deliveredOrders: number;
  activeProducts: number;
  lowStockItems: number;
  customerRating: number;
  ratingChange: number;
}

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  field?: string;
}
