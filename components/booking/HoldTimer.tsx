"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatClock } from "@/lib/format";

const left = (expiresAt: string) =>
  Math.max(0, Math.round((Date.parse(expiresAt) - Date.now()) / 1000));

// Counts down to the end of the 10-minute hold. The visible clock ticks every
// second; screen readers only hear whole minutes (polite live region).
// The clock starts after the page loads (null before), so the server's HTML
// and the browser's first render match.
export function HoldTimer({ expiresAt }: { expiresAt: string }) {
  const router = useRouter();
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (seconds === null) {
      setSeconds(left(expiresAt));
      return;
    }
    if (seconds <= 0) {
      router.refresh(); // the server now shows the hold as expired
      return;
    }
    const timer = setTimeout(() => setSeconds(left(expiresAt)), 1000);
    return () => clearTimeout(timer);
  }, [seconds, expiresAt, router]);

  const minutes = Math.floor((seconds ?? 0) / 60);
  const clock =
    seconds === null
      ? "--:--"
      : `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3 text-sm">
      <span>
        Hours held until {formatClock(expiresAt)}
        <span className="sr-only" aria-live="polite">
          {seconds === null
            ? ""
            : seconds > 0
              ? `About ${minutes + 1} minutes left`
              : "The hold has ended"}
        </span>
      </span>
      <span aria-hidden className="font-semibold tabular-nums">
        {clock}
      </span>
    </div>
  );
}
