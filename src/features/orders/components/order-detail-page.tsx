"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  MapPin,
  Package,
  CreditCard,
  User,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getOrder } from "@/lib/api/vendor";
import { cn, formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const WORKFLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "delivered",
];

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "returned", label: "Returned" },
];

interface OrderDetailPageProps {
  orderId: string;
}

export function OrderDetailPage({ orderId }: OrderDetailPageProps) {
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrder(orderId),
  });

  const [status, setStatus] = useState<OrderStatus | "">("");

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-48 lg:col-span-2" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Order not found"
          breadcrumbs={[
            { label: "Orders", href: "/orders" },
            { label: "Detail" },
          ]}
        />
        <EmptyState
          icon={Package}
          title="Order not found"
          description="This order may have been removed or the ID is invalid."
          action={
            <Button asChild variant="outline">
              <Link href="/orders">
                <ArrowLeft className="h-4 w-4" />
                Back to orders
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const currentStatus = status || order.orderStatus;
  const workflowIndex = WORKFLOW.indexOf(
    currentStatus as (typeof WORKFLOW)[number]
  );
  const isTerminal =
    currentStatus === "cancelled" || currentStatus === "returned";

  const subtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function handleStatusChange(value: string) {
    setStatus(value as OrderStatus);
    toast.success("Order status updated", {
      description: `${order!.orderNumber} → ${STATUS_OPTIONS.find((o) => o.value === value)?.label}`,
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={order.orderNumber}
        description={`Placed ${formatDate(order.createdAt, {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })}`}
        breadcrumbs={[
          { label: "Orders", href: "/orders" },
          { label: order.orderNumber },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={currentStatus} />
            <Select value={currentStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Update status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="shadow-sm lg:col-span-2">
          <CardHeader className="flex flex-row items-center gap-2 p-4 pb-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Line items</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="pr-4 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={`${item.productId}-${item.sku}`}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                          {item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <span className="font-medium">{item.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {item.sku}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNumber(item.quantity)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(item.price)}
                    </TableCell>
                    <TableCell className="pr-4 text-right font-medium tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="space-y-1.5 border-t px-4 py-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {formatCurrency(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax</span>
                <span className="tabular-nums">{formatCurrency(order.tax)}</span>
              </div>
              {order.discount > 0 ? (
                <div className="flex justify-between text-muted-foreground">
                  <span>Discount</span>
                  <span className="tabular-nums text-success">
                    −{formatCurrency(order.discount)}
                  </span>
                </div>
              ) : null}
              <div className="flex justify-between border-t pt-2 font-semibold">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(order.amount)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center gap-2 p-4 pb-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-4 pt-0 text-sm">
              <p className="font-medium">{order.customer.name}</p>
              <p className="text-muted-foreground">{order.customer.email}</p>
              {order.customer.phone ? (
                <p className="text-muted-foreground">{order.customer.phone}</p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center gap-2 p-4 pb-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium">
                Shipping address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0.5 p-4 pt-0 text-sm">
              <p className="font-medium">{order.shippingAddress.name}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.line1}
              </p>
              {order.shippingAddress.line2 ? (
                <p className="text-muted-foreground">
                  {order.shippingAddress.line2}
                </p>
              ) : null}
              <p className="text-muted-foreground">
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.zip}
              </p>
              <p className="text-muted-foreground">
                {order.shippingAddress.country}
              </p>
              {order.shippingAddress.phone ? (
                <p className="pt-1 text-muted-foreground">
                  {order.shippingAddress.phone}
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center gap-2 p-4 pb-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-medium">Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-4 pt-0 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium">{order.paymentMethod}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={order.paymentStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium tabular-nums">
                  {formatCurrency(order.amount)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm font-medium">Order timeline</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-2">
          {isTerminal ? (
            <div className="mb-4">
              <StatusBadge status={currentStatus} />
              <p className="mt-2 text-sm text-muted-foreground">
                This order is in a terminal state outside the standard delivery
                workflow.
              </p>
            </div>
          ) : null}

          <ol className="relative space-y-0 border-l border-border ml-3">
            {WORKFLOW.map((step, index) => {
              const event = order.timeline.find((t) => t.status === step);
              const completed =
                !isTerminal && workflowIndex >= 0 && index <= workflowIndex;
              const current =
                !isTerminal && workflowIndex >= 0 && index === workflowIndex;

              return (
                <li key={step} className="relative pb-6 pl-6 last:pb-0">
                  <span
                    className={cn(
                      "absolute -left-[9px] flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 bg-background",
                      completed
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/30"
                    )}
                  >
                    {completed ? <Check className="h-2.5 w-2.5" /> : null}
                  </span>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium capitalize",
                          current && "text-primary"
                        )}
                      >
                        {event?.label ?? step.replace(/_/g, " ")}
                      </p>
                      {event?.note ? (
                        <p className="text-xs text-muted-foreground">
                          {event.note}
                        </p>
                      ) : null}
                    </div>
                    {event?.timestamp ? (
                      <time className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(event.timestamp, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </time>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Pending
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
