import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = "brand",
  loading,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  hint?: string;
  tone?: "brand" | "success" | "warning" | "destructive";
  loading?: boolean;
}) {
  const toneClasses: Record<string, string> = {
    brand: "bg-primary/12 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/20 text-warning",
    destructive: "bg-destructive/12 text-destructive",
  };

  return (
    <Card className="hover-lift glass-panel gap-0 rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            {label}
          </p>
          {loading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <p className="font-display text-3xl font-bold tabular-nums">{value}</p>
          )}
          {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
        </div>
        <span
          className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", toneClasses[tone])}
        >
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
    </Card>
  );
}
