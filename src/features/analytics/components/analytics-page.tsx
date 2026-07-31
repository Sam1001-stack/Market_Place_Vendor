"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Eye,
  MousePointerClick,
  ShoppingBag,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KPICard, KPICardSkeleton } from "@/components/shared/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { categories } from "@/data/mock-data";
import { getDashboardData } from "@/lib/api/vendor";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontSize: "12px",
};

const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
];

export function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["analytics", "dashboard"],
    queryFn: getDashboardData,
  });

  const conversionMetrics = useMemo(() => {
    if (!data) return null;
    const sessions = Math.round(data.kpi.totalOrders * 12.4);
    const addToCart = Math.round(data.kpi.totalOrders * 3.2);
    const conversionRate =
      sessions > 0 ? (data.kpi.totalOrders / sessions) * 100 : 0;
    const cartRate = sessions > 0 ? (addToCart / sessions) * 100 : 0;
    const aov =
      data.kpi.totalOrders > 0
        ? data.kpi.totalRevenue / data.kpi.totalOrders
        : 0;
    return { sessions, addToCart, conversionRate, cartRate, aov };
  }, [data]);

  const categoryPie = categories.map((cat, i) => ({
    name: cat,
    value: [38, 27, 20, 15][i] ?? 10,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Conversion funnel, product performance, and traffic trends."
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {isLoading || !conversionMetrics ? (
          Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
        ) : (
          <>
            <KPICard
              title="Store sessions"
              value={formatNumber(conversionMetrics.sessions)}
              change={8.4}
              description="vs last period"
              icon={Eye}
            />
            <KPICard
              title="Add to cart rate"
              value={`${conversionMetrics.cartRate.toFixed(1)}%`}
              change={1.2}
              description="of sessions"
              icon={MousePointerClick}
            />
            <KPICard
              title="Conversion rate"
              value={`${conversionMetrics.conversionRate.toFixed(1)}%`}
              change={0.6}
              description="orders / sessions"
              icon={Target}
            />
            <KPICard
              title="Avg order value"
              value={formatCurrency(conversionMetrics.aov)}
              change={data?.kpi.revenueChange}
              description="per paid order"
              icon={ShoppingBag}
            />
          </>
        )}
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium">
              Product performance
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoading || !data ? (
              <Skeleton className="h-[280px] w-full rounded-lg" />
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.productPerformance}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) =>
                        String(v).length > 12
                          ? `${String(v).slice(0, 12)}…`
                          : String(v)
                      }
                    />
                    <YAxis
                      tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={36}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => [
                        formatNumber(Number(value ?? 0)),
                        "Units sold",
                      ]}
                    />
                    <Bar
                      dataKey="value"
                      fill="var(--chart-1)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium">
              Sales by category
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoading ? (
              <Skeleton className="h-[280px] w-full rounded-lg" />
            ) : (
              <div className="flex h-[280px] flex-col">
                <div className="min-h-0 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPie}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                      >
                        {categoryPie.map((_, i) => (
                          <Cell
                            key={i}
                            fill={PIE_COLORS[i % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value) => [
                          `${formatNumber(Number(value ?? 0))}%`,
                          "Share",
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="grid grid-cols-2 gap-1.5 pb-1">
                  {categoryPie.map((item, i) => (
                    <li
                      key={item.name}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          background: PIE_COLORS[i % PIE_COLORS.length],
                        }}
                      />
                      {item.name} ({item.value}%)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-medium">
            Order traffic trends
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {isLoading || !data ? (
            <Skeleton className="h-[240px] w-full rounded-lg" />
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.orderTrends}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) =>
                      String(v).replace(/^[A-Za-z]+ /, "")
                    }
                  />
                  <YAxis
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    width={28}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [
                      formatNumber(Number(value ?? 0)),
                      "Orders",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="var(--chart-3)"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {!isLoading && data ? (
        <p className="text-xs text-muted-foreground">
          Revenue change this period:{" "}
          <span className="font-medium text-foreground">
            {formatPercent(data.kpi.revenueChange)}
          </span>
          {" · "}
          Orders:{" "}
          <span className="font-medium text-foreground">
            {formatPercent(data.kpi.ordersChange)}
          </span>
        </p>
      ) : null}
    </div>
  );
}
