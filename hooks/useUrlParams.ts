"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";

// Filters that live in the URL. `set({ role: "OWNER", page: "" })` changes
// those keys ("" removes one) and goes back to page 1 unless `page` is given.
// `pending` is true while the server renders the new page.
export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const [params, setParams] = useOptimistic<URLSearchParams>(useSearchParams());
  const [pending, startTransition] = useTransition();

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!("page" in patch)) next.delete("page");
    startTransition(() => {
      // Seen at once, so a quick second change builds on this one.
      setParams(next);
      router.replace(`${pathname}${next.size ? `?${next}` : ""}`, {
        scroll: false,
      });
    });
  };

  return { params, set, pending };
}
