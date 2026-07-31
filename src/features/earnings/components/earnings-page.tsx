"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Banknote,
  CircleDollarSign,
  Clock,
  Percent,
  Wallet,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { KPICard, KPICardSkeleton } from "@/components/shared/kpi-card";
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
import { RequestPayoutDialog } from "@/features/earnings/components/request-payout-dialog";
import { getEarnings } from "@/lib/api/vendor";
import {
  cn,
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
} from "@/lib/utils";
import type { Transaction } from "@/types";

function typeLabel(type: Transaction["type"]) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export function EarningsPage() {
  const [payoutOpen, setPayoutOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["earnings"],
    queryFn: getEarnings,
  });

  const monthChange = useMemo(() => {
    if (!data) return 0;
    const { thisMonth, lastMonth } = data.summary;
    if (!lastMonth) return 0;
    return ((thisMonth - lastMonth) / lastMonth) * 100;
  }, [data]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings"
        description="Balances, settlements, and payout history."
        actions={
          <Button
            onClick={() => setPayoutOpen(true)}
            disabled={isLoading || !data}
          >
            <Banknote className="h-4 w-4" />
            Request payout
          </Button>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
        ) : (
          <>
            <KPICard
              title="Total earnings"
              value={formatCurrency(data.summary.totalEarnings)}
              icon={CircleDollarSign}
              description="lifetime net"
            />
            <KPICard
              title="Available balance"
              value={formatCurrency(data.summary.availableBalance)}
              icon={Wallet}
              description="ready to payout"
            />
            <KPICard
              title="Pending settlements"
              value={formatCurrency(data.summary.pendingSettlements)}
              icon={Clock}
              description="in processing"
            />
            <KPICard
              title="Commission deductions"
              value={formatCurrency(data.summary.commissionDeductions)}
              icon={Percent}
              description="platform fees"
            />
          </>
        )}
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium">This month</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoading || !data ? (
              <Skeleton className="h-10 w-32" />
            ) : (
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  {formatCurrency(data.summary.thisMonth)}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs font-medium",
                    monthChange >= 0 ? "text-success" : "text-destructive"
                  )}
                >
                  {formatPercent(monthChange)} vs last month (
                  {formatCurrency(data.summary.lastMonth)})
                </p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium">Last month</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {isLoading || !data ? (
              <Skeleton className="h-10 w-32" />
            ) : (
              <div>
                <p className="text-2xl font-semibold tracking-tight">
                  {formatCurrency(data.summary.lastMonth)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Closed period comparison baseline
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">Transaction history</h2>
        <div className="rounded-xl border bg-card shadow-sm">
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !data?.transactions.length ? (
            <EmptyState
              icon={CircleDollarSign}
              title="No transactions"
              description="Sales, refunds, and payouts will appear here."
              className="m-4"
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Description</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="px-4 text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.transactions.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell className="px-4 font-medium">
                      {txn.description}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {typeLabel(txn.type)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(txn.createdAt)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={txn.status} />
                    </TableCell>
                    <TableCell
                      className={cn(
                        "px-4 text-right tabular-nums font-medium",
                        txn.amount < 0
                          ? "text-destructive"
                          : "text-foreground"
                      )}
                    >
                      {txn.amount < 0 ? "−" : "+"}
                      {formatCurrency(Math.abs(txn.amount))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        {!isLoading && data ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Showing {formatNumber(data.transactions.length)} transactions
          </p>
        ) : null}
      </div>

      <RequestPayoutDialog
        open={payoutOpen}
        onOpenChange={setPayoutOpen}
        availableBalance={data?.summary.availableBalance ?? 0}
      />
    </div>
  );
}
