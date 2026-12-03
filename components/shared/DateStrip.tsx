"use client";

import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatDayParts } from "@/lib/format";
import { cn } from "@/lib/utils";

// A row of day buttons ("Sun 22", "Mon 23" …); scrolls sideways on phones.
// Used by the venue page's slot picker and the owner's blocked hours tab.
export function DateStrip({
  days,
  value,
  onChange,
}: {
  days: string[];
  value?: string;
  onChange: (date: string) => void;
}) {
  return (
    <fieldset className="flex min-w-0 gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
      <legend className="sr-only">Date</legend>
      {days.map((d) => {
        const { weekday, day } = formatDayParts(dateAtNoon(d));
        return (
          <button
            key={d}
            type="button"
            aria-pressed={d === value}
            aria-label={formatDate(dateAtNoon(d), "long")}
            onClick={() => onChange(d)}
            className={cn(
              "flex min-h-14 min-w-12 shrink-0 grow flex-col items-center justify-center rounded-xl border border-input px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              d === value &&
                "border-foreground bg-foreground text-background hover:border-foreground",
            )}
          >
            <span>{weekday}</span>
            <span
              className={cn(
                "text-base font-bold tabular-nums",
                d === value ? "text-background" : "text-foreground",
              )}
            >
              {day}
            </span>
          </button>
        );
      })}
    </fieldset>
  );
}
