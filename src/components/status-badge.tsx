import { Badge } from "@/components/ui/badge";
import type { AccountStatus, SubscriptionStatus } from "@/lib/educore";
import { cn } from "@/lib/utils";

const TONES: Record<string, string> = {
  active: "bg-success/15 text-success border-success/25",
  pending: "bg-warning/20 text-warning border-warning/30",
  suspended: "bg-destructive/12 text-destructive border-destructive/25",
  expired: "bg-muted text-muted-foreground border-border",
};

export function StatusBadge({
  status,
  label,
}: {
  status: AccountStatus | SubscriptionStatus;
  label?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", TONES[status])}
    >
      {label ?? status}
    </Badge>
  );
}
