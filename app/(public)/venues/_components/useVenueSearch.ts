"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import {
  parseVenueSearch,
  type VenueSearch,
  venueSearchQuery,
} from "@/lib/schemas/venue";

// The search state lives only in the URL (shareable, survives reload).
// `update` changes some filters and goes back to page 1.
export function useVenueSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  // Shows the new filters at once, before the page has loaded. Without this, a
  // quick second click would start from the old URL and drop the first one.
  const [search, setSearch] = useOptimistic(
    parseVenueSearch(Object.fromEntries(params)),
  );

  const update = (patch: Partial<VenueSearch>) => {
    const next = { ...search, ...patch, page: 1 };
    const q = venueSearchQuery(next);
    startTransition(() => {
      setSearch(next);
      router.push(q ? `/venues?${q}` : "/venues", { scroll: false });
    });
  };

  return { search, update, pending };
}
