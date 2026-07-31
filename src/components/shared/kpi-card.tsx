"use client";

import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatPercent } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  icon?: LucideIcon;
  description?: string;
  className?: string;
}

export function KPICard({
  title,
  value,
  change,
  icon: Icon,
  description,
  className,
}: KPICardProps) {
  const positive = change !== undefined && change >= 0;

  return (
    <Card className={cn("shadow-sm", className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="truncate text-xl font-semibold tracking-tight text-foreground">
              {value}
            </p>
          </div>
          {Icon ? (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Icon className="h-4 w-4" />
            </div>
          ) : null}
        </div>
        {(change !== undefined || description) && (
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            {change !== undefined ? (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-medium",
                  positive ? "text-success" : "text-destructive"
                )}
              >
                {positive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {formatPercent(change)}
              </span>
            ) : null}
            {description ? (
              <span className="text-muted-foreground">{description}</span>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function KPICardSkeleton() {
  return (
    <Card className="shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-3 w-20" />
      </CardContent>
    </Card>
  );
}
