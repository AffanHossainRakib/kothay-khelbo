"use client";

import { useEffect, useState } from "react";

// Seconds left, counting down to 0 once a second. `restart()` starts over.
// Used for "Resend code in 0:42" (the API allows one code per minute).
export function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return {
    left,
    label: `0:${String(left).padStart(2, "0")}`,
    restart: () => setLeft(seconds),
  };
}
