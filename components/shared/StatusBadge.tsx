import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// The one status → look mapping for the whole app (wireframe "Colours & badges").
// Tokens only, so both themes work. Monochrome on purpose: coral is kept for
// actions and selection, red for problems. Later features add statuses here.
const TONES = {
  ok: "border-foreground bg-foreground text-background",
  wait: "border-dashed border-muted-foreground bg-transparent text-foreground",
  done: "border-border bg-secondary text-muted-foreground",
  bad: "bg-destructive/10 text-destructive dark:bg-destructive/20",
  off: "border-border bg-transparent text-muted-foreground",
} as const;

const STATUS: Record<string, { label: string; tone: keyof typeof TONES }> = {
  PENDING: { label: "Pending", tone: "wait" },
  APPROVED: { label: "Approved", tone: "ok" },
  REJECTED: { label: "Rejected", tone: "bad" },
  ACTIVE: { label: "Active", tone: "ok" },
  SUSPENDED: { label: "Suspended", tone: "bad" },
  PENDING_PAYMENT: { label: "Pending payment", tone: "wait" },
  CONFIRMED: { label: "Confirmed", tone: "ok" },
  COMPLETED: { label: "Completed", tone: "done" },
  CANCELLED: { label: "Cancelled", tone: "bad" },
  EXPIRED: { label: "Expired", tone: "off" },
  NO_SHOW: { label: "No-show", tone: "off" },
  PAID: { label: "Paid", tone: "ok" },
  FAILED: { label: "Failed", tone: "bad" },
  REFUNDED: { label: "Refunded", tone: "done" },
  // Refund requests, shown next to a cancelled booking.
  REFUND_PENDING: { label: "Refund pending", tone: "wait" },
  REFUND_APPROVED: { label: "Refunded", tone: "done" },
  REFUND_REJECTED: { label: "Refund rejected", tone: "bad" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const { label, tone } = STATUS[status] ?? { label: status, tone: "off" };
  return (
    <Badge variant="outline" className={cn(TONES[tone], className)}>
      {label}
    </Badge>
  );
}
