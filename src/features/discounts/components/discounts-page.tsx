"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Percent, Plus, Tag } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { KPICard, KPICardSkeleton } from "@/components/shared/kpi-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreateDiscountSheet } from "@/features/discounts/components/create-discount-sheet";
import { getDiscounts } from "@/lib/api/vendor";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import type { Discount, DiscountType } from "@/types";

function formatDiscountValue(type: DiscountType, value: number) {
  if (type === "percentage") return `${value}%`;
  if (type === "bogo") return `BOGO ${value}%`;
  return formatCurrency(value);
}

function typeLabel(type: DiscountType) {
  if (type === "percentage") return "Percentage";
  if (type === "fixed") return "Fixed";
  return "BOGO";
}

export function DiscountsPage() {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["discounts"],
    queryFn: getDiscounts,
  });

  const kpis = useMemo(() => {
    const list = data ?? [];
    return {
      active: list.filter((d) => d.status === "active").length,
      redemptions: list.reduce((sum, d) => sum + d.usageCount, 0),
    };
  }, [data]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Discounts"
        description="Create and manage product discount campaigns."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Create discount
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {isLoading ? (
          <>
            <KPICardSkeleton />
            <KPICardSkeleton />
          </>
        ) : (
          <>
            <KPICard
              title="Active campaigns"
              value={formatNumber(kpis.active)}
              icon={Percent}
              description="currently live"
            />
            <KPICard
              title="Total redemptions"
              value={formatNumber(kpis.redemptions)}
              icon={Tag}
              description="across all campaigns"
            />
          </>
        )}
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
            icon={Percent}
            title="No discounts yet"
            description="Create your first campaign to boost conversions."
            className="m-4"
            action={
              <Button onClick={() => setOpen(true)}>
                <Plus className="h-4 w-4" />
                Create discount
              </Button>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-4">Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right px-4">Usage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((discount: Discount) => (
                <TableRow key={discount.id}>
                  <TableCell className="px-4 font-medium">
                    {discount.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {typeLabel(discount.type)}
                  </TableCell>
                  <TableCell>
                    {formatDiscountValue(discount.type, discount.value)}
                  </TableCell>
                  <TableCell>
                    {formatNumber(discount.products.length)}
                  </TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">
                    {formatDate(discount.startDate)} –{" "}
                    {formatDate(discount.endDate)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={discount.status} />
                  </TableCell>
                  <TableCell className="px-4 text-right tabular-nums">
                    {formatNumber(discount.usageCount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <CreateDiscountSheet open={open} onOpenChange={setOpen} />
    </div>
  );
}
