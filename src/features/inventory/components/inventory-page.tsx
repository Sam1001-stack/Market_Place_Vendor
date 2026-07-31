"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  AlertTriangle,
  Boxes,
  Package,
  PackageX,
  Layers,
} from "lucide-react";
import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { EmptyState } from "@/components/shared/empty-state";
import { KPICard, KPICardSkeleton } from "@/components/shared/kpi-card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BulkStockDialog } from "@/features/inventory/components/bulk-stock-dialog";
import { inventoryColumns } from "@/features/inventory/components/inventory-columns";
import { useDebounce } from "@/hooks/use-debounce";
import { getInventory } from "@/lib/api/vendor";
import { formatDate, formatNumber } from "@/lib/utils";
import type { StockStatus } from "@/types";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "in_stock", label: "In Stock" },
  { value: "low_stock", label: "Low Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
  { value: "reserved", label: "Reserved" },
];

const HISTORY_TYPE_LABEL: Record<string, string> = {
  restock: "Restock",
  sale: "Sale",
  adjustment: "Adjustment",
  return: "Return",
  reserved: "Reserved",
};

export function InventoryPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [rowSelection, setRowSelection] = useState({});
  const [bulkOpen, setBulkOpen] = useState(false);
  const pageSize = 10;
  const debouncedSearch = useDebounce(search, 300);

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["inventory", "stats"],
    queryFn: () => getInventory({ page: 1, pageSize: 100 }),
  });

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      "inventory",
      { search: debouncedSearch, status, page, pageSize },
    ],
    queryFn: () =>
      getInventory({
        search: debouncedSearch || undefined,
        status: status === "all" ? undefined : (status as StockStatus),
        page,
        pageSize,
      }),
  });

  const columns = useMemo(() => inventoryColumns, []);

  const table = useReactTable({
    data: data?.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    onRowSelectionChange: setRowSelection,
    state: { rowSelection },
    manualPagination: true,
    pageCount: data?.totalPages ?? 1,
    getRowId: (row) => row.id,
  });

  const selectedCount = Object.keys(rowSelection).length;

  const kpis = useMemo(() => {
    const items = statsData?.data ?? [];
    return {
      totalSkus: items.length,
      lowStock: items.filter((i) => i.status === "low_stock").length,
      outOfStock: items.filter((i) => i.status === "out_of_stock").length,
      totalUnits: items.reduce((sum, i) => sum + i.available, 0),
    };
  }, [statsData]);

  const alerts = useMemo(() => {
    const items = statsData?.data ?? [];
    return items.filter(
      (i) => i.status === "low_stock" || i.status === "out_of_stock"
    );
  }, [statsData]);

  const history = data?.history ?? statsData?.history ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Track stock levels, warehouses, and inventory movements."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
        ) : (
          <>
            <KPICard
              title="Total SKUs"
              value={formatNumber(kpis.totalSkus)}
              icon={Boxes}
            />
            <KPICard
              title="Low Stock"
              value={formatNumber(kpis.lowStock)}
              icon={AlertTriangle}
              description="needs restock"
            />
            <KPICard
              title="Out of Stock"
              value={formatNumber(kpis.outOfStock)}
              icon={PackageX}
            />
            <KPICard
              title="Total Units"
              value={formatNumber(kpis.totalUnits)}
              icon={Layers}
            />
          </>
        )}
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {alerts.length > 0 ? (
            <Card className="border-warning/40 bg-warning/5 shadow-sm">
              <CardHeader className="flex flex-row items-center gap-2 p-4 pb-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                <CardTitle className="text-sm font-medium">
                  Low stock alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 p-4 pt-0">
                {alerts.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-md border bg-card px-3 py-2 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="h-8 w-8 shrink-0 overflow-hidden rounded border bg-muted">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.sku} · {formatNumber(item.available)} available
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
                {alerts.length > 5 ? (
                  <p className="text-xs text-muted-foreground">
                    +{alerts.length - 5} more items need attention
                  </p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          <DataTableToolbar
            searchValue={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            searchPlaceholder="Search product or SKU…"
            filterSlot={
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
            }
          />

          {selectedCount > 0 ? (
            <div className="flex items-center gap-3 rounded-md border bg-muted/40 px-3 py-2 text-sm">
              <span className="font-medium">{selectedCount} selected</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBulkOpen(true)}
              >
                Update stock
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setRowSelection({})}
              >
                Clear
              </Button>
            </div>
          ) : null}

          <div className="rounded-xl border bg-card shadow-sm">
            {isLoading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !data?.data.length ? (
              <EmptyState
                icon={Package}
                title="No inventory items"
                description="Try adjusting filters or add products to your catalog."
                className="m-4"
                action={
                  <Button asChild variant="outline">
                    <Link href="/products">View products</Link>
                  </Button>
                }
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
                        data-state={row.getIsSelected() && "selected"}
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
                    {data.total} SKU{data.total === 1 ? "" : "s"}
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
        </TabsContent>

        <TabsContent value="history">
          <div className="rounded-xl border bg-card shadow-sm">
            {statsLoading && !history.length ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : !history.length ? (
              <EmptyState
                icon={Layers}
                title="No stock history"
                description="Inventory movements will appear here."
                className="m-4"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="px-3">Date</TableHead>
                    <TableHead className="px-3">Product</TableHead>
                    <TableHead className="px-3">Type</TableHead>
                    <TableHead className="px-3">Change</TableHead>
                    <TableHead className="px-3">Note</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="px-3 py-2.5 text-sm text-muted-foreground">
                        {formatDate(entry.createdAt, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <p className="font-medium">{entry.productName}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {entry.sku}
                        </p>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <span className="text-sm font-medium">
                          {HISTORY_TYPE_LABEL[entry.type] ?? entry.type}
                        </span>
                      </TableCell>
                      <TableCell className="px-3 py-2.5">
                        <span
                          className={
                            entry.change > 0
                              ? "font-medium tabular-nums text-success"
                              : "font-medium tabular-nums text-destructive"
                          }
                        >
                          {entry.change > 0 ? "+" : ""}
                          {entry.change}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[280px] px-3 py-2.5 text-sm text-muted-foreground">
                        {entry.note}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <BulkStockDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        selectedCount={selectedCount}
        onSuccess={() => setRowSelection({})}
      />
    </div>
  );
}
