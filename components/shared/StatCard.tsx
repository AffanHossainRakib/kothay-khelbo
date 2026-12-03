import type { ReactNode } from "react";

// One headline number on a dashboard: label, value, and a short line under it.
export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border p-4 sm:p-5">
      <span className="text-sm font-semibold text-muted-foreground">
        {label}
      </span>
      <span className="text-[22px] leading-tight sm:text-[28px] font-bold tracking-[-0.02em] tabular-nums">
        {value}
      </span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}
