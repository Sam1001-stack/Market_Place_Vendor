"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { Star } from "lucide-react";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import type { Customer } from "@/types";

export const customerColumns: ColumnDef<Customer>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div className="flex items-center gap-3 min-w-[180px]">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted text-xs font-medium">
          {row.original.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={row.original.avatar}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            row.original.name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.name}</p>
          {row.original.phone ? (
            <p className="text-xs text-muted-foreground">{row.original.phone}</p>
          ) : null}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">{row.original.email}</span>
    ),
  },
  {
    accessorKey: "orders",
    header: "Orders",
    cell: ({ row }) => (
      <span className="tabular-nums">{formatNumber(row.original.orders)}</span>
    ),
  },
  {
    accessorKey: "totalSpent",
    header: "Total spent",
    cell: ({ row }) => (
      <span className="font-medium tabular-nums">
        {formatCurrency(row.original.totalSpent)}
      </span>
    ),
  },
  {
    accessorKey: "lastOrderAt",
    header: "Last order",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {formatDate(row.original.lastOrderAt)}
      </span>
    ),
  },
  {
    accessorKey: "rating",
    header: "Rating",
    cell: ({ row }) => {
      const rating = row.original.rating;
      if (rating == null) {
        return <span className="text-muted-foreground">—</span>;
      }
      return (
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {rating.toFixed(1)}
        </span>
      );
    },
  },
];
