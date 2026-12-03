"use client";

import { CheckCircle2Icon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";

type Item = { id: string; status: string };

// Queue on the left, the selected item's review panel on the right (stacked on
// phones). Used for owner applications and venues.
export function ReviewBoard<T extends Item>({
  items,
  title,
  subtitle,
  panel,
  emptyTitle,
  emptyText,
}: {
  items: T[];
  title: (item: T) => string;
  subtitle: (item: T) => string;
  panel: (item: T) => React.ReactNode;
  emptyTitle: string;
  emptyText: string;
}) {
  const [selectedId, setSelectedId] = useState(items[0]?.id);
  const selected = items.find((i) => i.id === selectedId) ?? items[0];

  if (!selected) {
    return (
      <EmptyState
        icon={CheckCircle2Icon}
        title={emptyTitle}
        description={emptyText}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={item.id === selected.id}
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                item.id === selected.id && "border-foreground bg-muted",
              )}
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium">{title(item)}</span>
                <span className="truncate text-sm text-muted-foreground">
                  {subtitle(item)}
                </span>
              </span>
              <StatusBadge status={item.status} />
            </button>
          </li>
        ))}
      </ul>
      <div key={selected.id}>{panel(selected)}</div>
    </div>
  );
}
