import {
  vendor,
  dashboardKPI,
  revenueChart,
  monthlySales,
  orderTrends,
  productPerformance,
  products,
  inventory,
  inventoryHistory,
  orders,
  shipments,
  customers,
  discounts,
  coupons,
  transactions,
  earningsSummary,
  reviews,
  categories,
  warehouses,
  couriers,
} from "@/data/mock-data";
import type {
  Customer,
  Discount,
  Coupon,
  DashboardKPI,
  ChartPoint,
  EarningsSummary,
  InventoryItem,
  InventoryHistory,
  Order,
  PaginatedResponse,
  Product,
  Review,
  Shipment,
  Transaction,
  Vendor,
} from "@/types";
// When wiring the real backend, swap mock returns for `api.get(...)` calls.
// import { api } from "./client";

function delay(ms = 300 + Math.random() * 300) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function paginate<T>(
  items: T[],
  page = 1,
  pageSize = 10
): PaginatedResponse<T> {
  const safePage = Math.max(1, page);
  const safeSize = Math.max(1, pageSize);
  const start = (safePage - 1) * safeSize;
  const data = items.slice(start, start + safeSize);
  const total = items.length;
  return {
    data,
    total,
    page: safePage,
    pageSize: safeSize,
    totalPages: Math.max(1, Math.ceil(total / safeSize)),
  };
}

export interface ListParams {
  search?: string;
  status?: string;
  paymentStatus?: string;
  courier?: string;
  page?: number;
  pageSize?: number;
}

export interface DashboardData {
  vendor: Vendor;
  kpi: DashboardKPI;
  revenueChart: ChartPoint[];
  monthlySales: ChartPoint[];
  orderTrends: ChartPoint[];
  productPerformance: ChartPoint[];
}

export interface ReportsData {
  revenueChart: ChartPoint[];
  monthlySales: ChartPoint[];
  orderTrends: ChartPoint[];
  productPerformance: ChartPoint[];
  transactions: Transaction[];
  categories: string[];
}

export interface EarningsData {
  summary: EarningsSummary;
  transactions: Transaction[];
}

export async function getDashboardData(): Promise<DashboardData> {
  await delay();
  // return api.get<DashboardData>("/vendor/dashboard");
  return {
    vendor,
    kpi: dashboardKPI,
    revenueChart,
    monthlySales,
    orderTrends,
    productPerformance,
  };
}

export async function getProducts(
  params?: ListParams
): Promise<PaginatedResponse<Product>> {
  await delay();
  // return api.get<PaginatedResponse<Product>>("/vendor/products", { params });
  let filtered = [...products];

  if (params?.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  if (params?.status) {
    filtered = filtered.filter((p) => p.status === params.status);
  }

  return paginate(filtered, params?.page, params?.pageSize);
}

export async function getProduct(id: string): Promise<Product | null> {
  await delay();
  // return api.get<Product>(`/vendor/products/${id}`);
  return products.find((p) => p.id === id) ?? null;
}

export async function getInventory(
  params?: ListParams
): Promise<
  PaginatedResponse<InventoryItem> & { history: InventoryHistory[] }
> {
  await delay();
  // return api.get("/vendor/inventory", { params });
  let filtered = [...inventory];

  if (params?.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (i) =>
        i.productName.toLowerCase().includes(q) ||
        i.sku.toLowerCase().includes(q)
    );
  }

  if (params?.status) {
    filtered = filtered.filter((i) => i.status === params.status);
  }

  return {
    ...paginate(filtered, params?.page, params?.pageSize),
    history: inventoryHistory,
  };
}

export async function getOrders(
  params?: ListParams
): Promise<PaginatedResponse<Order>> {
  await delay();
  // return api.get<PaginatedResponse<Order>>("/vendor/orders", { params });
  let filtered = [...orders];

  if (params?.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q)
    );
  }

  if (params?.status) {
    filtered = filtered.filter((o) => o.orderStatus === params.status);
  }

  if (params?.paymentStatus) {
    filtered = filtered.filter((o) => o.paymentStatus === params.paymentStatus);
  }

  return paginate(filtered, params?.page, params?.pageSize);
}

export async function getOrder(id: string): Promise<Order | null> {
  await delay();
  // return api.get<Order>(`/vendor/orders/${id}`);
  return (
    orders.find((o) => o.id === id || o.orderNumber === id) ?? null
  );
}

export async function getShipments(
  params?: ListParams
): Promise<PaginatedResponse<Shipment>> {
  await delay();
  // return api.get<PaginatedResponse<Shipment>>("/vendor/shipments", { params });
  let filtered = [...shipments];

  if (params?.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.orderNumber.toLowerCase().includes(q) ||
        s.trackingNumber.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q)
    );
  }

  if (params?.status) {
    filtered = filtered.filter((s) => s.status === params.status);
  }

  if (params?.courier) {
    filtered = filtered.filter((s) => s.courier === params.courier);
  }

  return paginate(filtered, params?.page, params?.pageSize);
}

export async function getCustomers(
  params?: ListParams
): Promise<PaginatedResponse<Customer>> {
  await delay();
  // return api.get<PaginatedResponse<Customer>>("/vendor/customers", { params });
  let filtered = [...customers];

  if (params?.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }

  return paginate(filtered, params?.page, params?.pageSize);
}

export async function getDiscounts(): Promise<Discount[]> {
  await delay();
  // return api.get<Discount[]>("/vendor/discounts");
  return discounts;
}

export async function getCoupons(): Promise<Coupon[]> {
  await delay();
  // return api.get<Coupon[]>("/vendor/coupons");
  return coupons;
}

export async function getReports(): Promise<ReportsData> {
  await delay();
  // return api.get<ReportsData>("/vendor/reports");
  return {
    revenueChart,
    monthlySales,
    orderTrends,
    productPerformance,
    transactions,
    categories,
  };
}

export async function getEarnings(): Promise<EarningsData> {
  await delay();
  // return api.get<EarningsData>("/vendor/earnings");
  return {
    summary: earningsSummary,
    transactions,
  };
}

export async function getReviews(): Promise<Review[]> {
  await delay();
  // return api.get<Review[]>("/vendor/reviews");
  return reviews;
}

export async function getMeta() {
  await delay();
  return { categories, warehouses, couriers };
}
