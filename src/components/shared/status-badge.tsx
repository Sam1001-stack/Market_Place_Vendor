import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  OrderStatus,
  PaymentStatus,
  ProductStatus,
  ShipmentStatus,
  StockStatus,
  CouponStatus,
  SettlementStatus,
} from "@/types";

type StatusValue =
  | OrderStatus
  | PaymentStatus
  | ProductStatus
  | ShipmentStatus
  | StockStatus
  | CouponStatus
  | SettlementStatus
  | string;

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  // Order
  pending: { label: "Pending", variant: "warning" },
  confirmed: { label: "Confirmed", variant: "secondary" },
  processing: { label: "Processing", variant: "default" },
  packed: { label: "Packed", variant: "secondary" },
  shipped: { label: "Shipped", variant: "default" },
  delivered: { label: "Delivered", variant: "success" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  returned: { label: "Returned", variant: "outline" },

  // Payment
  paid: { label: "Paid", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  refunded: { label: "Refunded", variant: "outline" },
  partial: { label: "Partial", variant: "warning" },

  // Product
  active: { label: "Active", variant: "success" },
  draft: { label: "Draft", variant: "secondary" },
  archived: { label: "Archived", variant: "outline" },
  out_of_stock: { label: "Out of Stock", variant: "destructive" },

  // Stock
  in_stock: { label: "In Stock", variant: "success" },
  low_stock: { label: "Low Stock", variant: "warning" },
  reserved: { label: "Reserved", variant: "secondary" },

  // Shipment
  picked_up: { label: "Picked Up", variant: "secondary" },
  in_transit: { label: "In Transit", variant: "default" },
  out_for_delivery: { label: "Out for Delivery", variant: "default" },

  // Coupon / Discount
  scheduled: { label: "Scheduled", variant: "secondary" },
  expired: { label: "Expired", variant: "outline" },
  disabled: { label: "Disabled", variant: "outline" },
};

function humanize(status: string) {
  return status
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

interface StatusBadgeProps {
  status: StatusValue;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: humanize(status),
    variant: "outline" as const,
  };

  return (
    <Badge variant={config.variant} className={cn("font-medium", className)}>
      {config.label}
    </Badge>
  );
}
