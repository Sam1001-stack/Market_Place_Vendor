"use client";

import Link from "next/link";
import { AlertTriangle, Package, Star } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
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
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import type { ChartPoint, InventoryItem, Order, Review } from "@/types";

export function RecentOrdersWidget({ orders }: { orders: Order[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
        <CardTitle className="text-sm font-medium">Recent Orders</CardTitle>
        <Link
          href="/orders"
          className="text-xs font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="New orders will appear here."
            className="m-4 border-0 py-8"
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="pl-4">
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{order.customer.name}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.orderStatus} />
                  </TableCell>
                  <TableCell className="pr-4 text-right font-medium">
                    {formatCurrency(order.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export function TopProductsWidget({ products }: { products: ChartPoint[] }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm font-medium">Top Selling Products</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-2">
        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No sales data"
            className="border-0 py-6"
          />
        ) : (
          products.slice(0, 5).map((product, index) => (
            <div key={product.label} className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{product.label}</p>
              </div>
              <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
                {formatNumber(product.value)} sold
              </span>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function LowInventoryWidget({ items }: { items: InventoryItem[] }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm font-medium">Low Inventory Alerts</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-2">
        {items.length === 0 ? (
          <EmptyState
            icon={AlertTriangle}
            title="Stock looks healthy"
            description="No low-stock items right now."
            className="border-0 py-6"
          />
        ) : (
          items.slice(0, 5).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-md border border-warning/20 bg-warning/5 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.productName}</p>
                <p className="text-xs text-muted-foreground">{item.sku}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold text-warning">
                  {item.available} left
                </p>
                <StatusBadge status={item.status} />
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function CustomerReviewsWidget({ reviews }: { reviews: Review[] }) {
  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-sm font-medium">Customer Reviews</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-2">
        {reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No reviews yet"
            className="border-0 py-6"
          />
        ) : (
          reviews.slice(0, 4).map((review) => (
            <div key={review.id} className="space-y-1 border-b border-border/60 pb-3 last:border-0 last:pb-0">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium">{review.customerName}</p>
                <span className="inline-flex items-center gap-0.5 text-xs font-medium text-warning">
                  <Star className="h-3 w-3 fill-current" />
                  {review.rating.toFixed(1)}
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {review.productName}
              </p>
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {review.comment}
              </p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

export function WidgetsSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="p-4 pb-2">
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="space-y-3 p-4 pt-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
