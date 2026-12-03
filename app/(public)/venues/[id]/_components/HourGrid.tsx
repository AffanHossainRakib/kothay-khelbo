"use client";

import { formatHour, formatHourRange, formatMoney } from "@/lib/format";
import { inRange } from "@/lib/slot-selection";
import { cn } from "@/lib/utils";
import { useSlotSelection } from "@/stores/slot-selection";
import type { Slot } from "@/types/booking";

const STATUS_TEXT = {
  free: "available",
  held: "being booked by someone",
  booked: "booked",
  blocked: "not available",
  past: "already started",
} as const;

// One button per opening hour. Only free hours can be picked; the label reads
// like "7 PM to 8 PM, peak, ৳2,400, available" for screen readers.
export function HourGrid({ slots }: { slots: Slot[] }) {
  const { range, toggle } = useSlotSelection();

  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3">
      {slots.map((slot) => {
        const picked = inRange(range, slot.hour);
        const free = slot.status === "free";
        return (
          <li key={slot.hour}>
            <button
              type="button"
              disabled={!free}
              aria-pressed={picked}
              aria-label={`${formatHourRange(slot.hour, 1)}, ${slot.isPeak ? "peak, " : ""}${formatMoney(slot.price)}, ${STATUS_TEXT[slot.status]}`}
              onClick={() => toggle(slot.hour)}
              className={cn(
                "relative flex min-h-14 w-full flex-col items-center justify-center rounded-xl border border-input px-1 py-1.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                free && "hover:border-foreground",
                picked &&
                  "border-primary bg-primary text-primary-foreground hover:border-primary",
                (slot.status === "booked" || slot.status === "held") &&
                  "border-transparent bg-muted text-muted-foreground line-through",
                slot.status === "blocked" &&
                  "border-dashed bg-muted/50 text-muted-foreground",
                slot.status === "past" && "text-muted-foreground/60",
              )}
            >
              <span className="font-bold tabular-nums">
                {formatHour(slot.hour)}
              </span>
              <span
                className={cn(
                  "text-xs tabular-nums",
                  !picked && "text-muted-foreground",
                )}
              >
                {free
                  ? formatMoney(slot.price)
                  : slot.status === "past"
                    ? "Past"
                    : slot.status === "blocked"
                      ? "Closed"
                      : "Booked"}
              </span>
              {slot.isPeak && free && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1.5 right-1.5 size-1.5 rounded-full",
                    picked ? "bg-primary-foreground" : "bg-peak",
                  )}
                />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
