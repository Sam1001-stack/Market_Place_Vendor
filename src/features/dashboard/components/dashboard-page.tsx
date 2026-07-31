"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  DollarSign,
  ShoppingCart,
  Clock,
  CheckCircle2,
  Package,
  AlertTriangle,
  Star,
} from "lucide-react";
import { KPICard, KPICardSkeleton } from "@/components/shared/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import {
  ChartsSkeleton,
  MonthlySalesChart,
  OrderTrendsChart,
  RevenueChart,
} from "@/features/dashboard/components/dashboard-charts";
import {
  CustomerReviewsWidget,
  LowInventoryWidget,
  RecentOrdersWidget,
  TopProductsWidget,
  WidgetsSkeleton,
} from "@/features/dashboard/components/dashboard-widgets";
import {
  getDashboardData,
  getInventory,
  getOrders,
  getReviews,
} from "@/lib/api/vendor";
import { formatCurrency, formatNumber } from "@/lib/utils";

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [dashboard, ordersRes, inventoryRes, reviews] = await Promise.all([
        getDashboardData(),
        getOrders({ page: 1, pageSize: 6 }),
        getInventory({ status: "low_stock", page: 1, pageSize: 8 }),
        getReviews(),
      ]);
      return {
        ...dashboard,
        recentOrders: ordersRes.data,
        lowStock: inventoryRes.data,
        reviews: reviews.slice(0, 6),
      };
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of store performance, orders, and inventory."
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7"
      >
        {isLoading || !data
          ? Array.from({ length: 7 }).map((_, i) => <KPICardSkeleton key={i} />)
          : (
            <>
              <KPICard
                title="Total Revenue"
                value={formatCurrency(data.kpi.totalRevenue)}
                change={data.kpi.revenueChange}
                description="vs last period"
                icon={DollarSign}
              />
              <KPICard
                title="Total Orders"
                value={formatNumber(data.kpi.totalOrders)}
                change={data.kpi.ordersChange}
                description="vs last period"
                icon={ShoppingCart}
              />
              <KPICard
                title="Pending Orders"
                value={formatNumber(data.kpi.pendingOrders)}
                icon={Clock}
              />
              <KPICard
                title="Delivered Orders"
                value={formatNumber(data.kpi.deliveredOrders)}
                icon={CheckCircle2}
              />
              <KPICard
                title="Active Products"
                value={formatNumber(data.kpi.activeProducts)}
                icon={Package}
              />
              <KPICard
                title="Low Stock Items"
                value={formatNumber(data.kpi.lowStockItems)}
                icon={AlertTriangle}
              />
              <KPICard
                title="Customer Ratings"
                value={data.kpi.customerRating.toFixed(1)}
                change={data.kpi.ratingChange}
                description="avg score"
                icon={Star}
              />
            </>
          )}
      </motion.div>

      {isLoading || !data ? (
        <ChartsSkeleton />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="grid gap-4 lg:grid-cols-3"
        >
          <RevenueChart data={data.revenueChart} />
          <MonthlySalesChart data={data.monthlySales} />
          <OrderTrendsChart data={data.orderTrends} />
        </motion.div>
      )}

      {isLoading || !data ? (
        <WidgetsSkeleton />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="grid gap-4 lg:grid-cols-2"
        >
          <RecentOrdersWidget orders={data.recentOrders} />
          <TopProductsWidget products={data.productPerformance} />
          <LowInventoryWidget items={data.lowStock} />
          <CustomerReviewsWidget reviews={data.reviews} />
        </motion.div>
      )}
    </div>
  );
}
