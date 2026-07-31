"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Tag } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateCouponDialog } from "@/features/coupons/components/create-coupon-dialog";
import { getCoupons } from "@/lib/api/vendor";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import type { Coupon, DiscountType } from "@/types";

const tooltipStyle = {
  backgroundColor: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "8px",
  fontSize: "12px",
};

function formatCouponValue(type: DiscountType, value: number) {
  return type === "percentage" ? `${value}%` : formatCurrency(value);
}

export function CouponsPage() {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["coupons"],
    queryFn: getCoupons,
  });

  const usageChart = useMemo(
    () =>
      (data ?? []).map((c) => ({
        label: c.code,
        value: c.usedCount,
        max: c.maxUses,
      })),
    [data]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons"
        description="Promo codes, usage limits, and redemption analytics."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Create coupon
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium">
              Coupon usage
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoading ? (
              <Skeleton className="h-[220px] w-full rounded-lg" />
            ) : (
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={usageChart}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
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
                        "Redemptions",
                      ]}
                    />
                    <Bar
                      dataKey="value"
                      fill="var(--chart-2)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="rounded-xl border bg-card shadow-sm">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !data?.length ? (
          <EmptyState
            icon={Tag}
            title="No coupons yet"
            description="Create a promo code to drive first-time purchases."
            className="m-4"
            action={
              <Button onClick={() => setOpen(true)}>
                <Plus className="h-4 w-4" />
                Create coupon
              </Button>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-4">Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Min order</TableHead>
                <TableHead>Used / Max</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead className="px-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((coupon: Coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell className="px-4">
                    <div>
                      <p className="font-mono text-sm font-semibold tracking-wide">
                        {coupon.code}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {coupon.description}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize text-muted-foreground">
                    {coupon.type}
                  </TableCell>
                  <TableCell>
                    {formatCouponValue(coupon.type, coupon.value)}
                  </TableCell>
                  <TableCell>{formatCurrency(coupon.minOrder)}</TableCell>
                  <TableCell className="tabular-nums">
                    {formatNumber(coupon.usedCount)} /{" "}
                    {formatNumber(coupon.maxUses)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(coupon.startDate)} –{" "}
                    {formatDate(coupon.endDate)}
                  </TableCell>
                  <TableCell className="px-4">
                    <StatusBadge status={coupon.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <CreateCouponDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
