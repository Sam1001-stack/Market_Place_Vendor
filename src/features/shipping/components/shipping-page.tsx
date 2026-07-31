"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
} from "lucide-react";
import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { KPICard, KPICardSkeleton } from "@/components/shared/kpi-card";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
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
import { shipmentColumns } from "@/features/shipping/components/shipment-columns";
import { useDebounce } from "@/hooks/use-debounce";
import { getMeta, getShipments } from "@/lib/api/vendor";
import { formatNumber } from "@/lib/utils";
import type { ShipmentStatus } from "@/types";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "picked_up", label: "Picked Up" },
  { value: "in_transit", label: "In Transit" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "failed", label: "Failed" },
  { value: "returned", label: "Returned" },
];

function isSameDay(a: string | Date, b: Date) {
  const d = new Date(a);
  return (
    d.getFullYear() === b.getFullYear() &&
    d.getMonth() === b.getMonth() &&
    d.getDate() === b.getDate()
  );
}

export function ShippingPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [courier, setCourier] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const debouncedSearch = useDebounce(search, 300);

  const { data: meta } = useQuery({
    queryKey: ["meta"],
    queryFn: getMeta,
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["shipments", "stats"],
    queryFn: () => getShipments({ page: 1, pageSize: 100 }),
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "shipments",
      { search: debouncedSearch, status, courier, page, pageSize },
    ],
    queryFn: () =>
      getShipments({
        search: debouncedSearch || undefined,
        status: status === "all" ? undefined : (status as ShipmentStatus),
        courier: courier === "all" ? undefined : courier,
        page,
        pageSize,
      }),
  });

  const columns = useMemo(() => shipmentColumns, []);

  const table = useReactTable({
    data: data?.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.totalPages ?? 1,
    getRowId: (row) => row.id,
  });

  const kpis = useMemo(() => {
    const items = statsData?.data ?? [];
    const today = new Date();
    return {
      inTransit: items.filter((s) => s.status === "in_transit").length,
      outForDelivery: items.filter((s) => s.status === "out_for_delivery")
        .length,
      deliveredToday: items.filter(
        (s) =>
          s.status === "delivered" &&
          s.deliveredAt &&
          isSameDay(s.deliveredAt, today)
      ).length,
      pendingPickup: items.filter((s) => s.status === "pending").length,
    };
  }, [statsData]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipping"
        description="Track shipments, couriers, and delivery status."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
        ) : (
          <>
            <KPICard
              title="In Transit"
              value={formatNumber(kpis.inTransit)}
              icon={Truck}
            />
            <KPICard
              title="Out for Delivery"
              value={formatNumber(kpis.outForDelivery)}
              icon={Package}
            />
            <KPICard
              title="Delivered Today"
              value={formatNumber(kpis.deliveredToday)}
              icon={CheckCircle2}
            />
            <KPICard
              title="Pending Pickup"
              value={formatNumber(kpis.pendingPickup)}
              icon={Clock}
            />
          </>
        )}
      </div>

      <DataTableToolbar
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search tracking, order, customer…"
        filterSlot={
          <>
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={courier}
              onValueChange={(value) => {
                setCourier(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Courier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All couriers</SelectItem>
                {(meta?.couriers ?? []).map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
      />

      <div className="rounded-xl border bg-card shadow-sm">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : !data?.data.length ? (
          <EmptyState
            icon={Truck}
            title="No shipments found"
            description="Try adjusting search or filters."
            className="m-4"
          />
        ) : (
          <>
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="px-3">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    className={isFetching ? "opacity-70" : undefined}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="px-3 py-2.5">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
              <p className="text-muted-foreground">
                {data.total} shipment{data.total === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="tabular-nums text-muted-foreground">
                  Page {data.page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
