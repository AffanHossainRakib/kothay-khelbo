import { SearchXIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pagination } from "@/components/shared/Pagination";
import { VENUE_GRID, VenueCard } from "@/components/shared/VenueCard";
import { Button } from "@/components/ui/button";
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatMoney } from "@/lib/format";
import {
  activeFilterCount,
  type VenueSearch,
  venueSearchQuery,
} from "@/lib/schemas/venue";
import { searchVenues } from "@/lib/venues";
import type { Area, Sport } from "@/types/venue";

// Live results for the URL's filters (never cached here; the API caches them in Redis).
export async function VenueResults({
  search,
  areas,
  sports,
}: {
  search: VenueSearch;
  areas: Area[];
  sports: Sport[];
}) {
  const { data, meta } = await searchVenues(search);
  const filtered = activeFilterCount(search) > 0 || search.searchTerm !== "";

  if (data.length === 0) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title="No venues match these filters"
        description={
          filtered
            ? "Try another area, sport or date, widen the price range, or clear the filters."
            : "No venues are listed yet. Check back soon."
        }
        action={
          filtered && (
            <Button asChild>
              <Link href="/venues">Clear filters</Link>
            </Button>
          )
        }
      />
    );
  }

  const names = (slugs: string[], list: { slug: string; name: string }[]) =>
    slugs.map((s) => list.find((x) => x.slug === s)?.name ?? s);
  const price =
    search.minPrice !== undefined || search.maxPrice !== undefined
      ? `${search.minPrice !== undefined ? formatMoney(search.minPrice) : "any"} to ${search.maxPrice !== undefined ? formatMoney(search.maxPrice) : "any"}`
      : null;
  const summary = [
    ...names(search.area, areas),
    ...names(search.sport, sports),
    ...(price ? [price] : []),
    ...(search.date ? [`free on ${formatDate(dateAtNoon(search.date))}`] : []),
  ];

  return (
    <div className="flex flex-col gap-6">
      <p className="text-[15px] text-muted-foreground" aria-live="polite">
        <span className="tabular-nums">{meta.total}</span>{" "}
        {meta.total === 1 ? "venue" : "venues"}
        {summary.length > 0 && ` · ${summary.join(" · ")}`}
        {search.searchTerm && ` · "${search.searchTerm}"`}
      </p>
      <div className={VENUE_GRID}>
        {data.map((v, i) => (
          <VenueCard key={v.id} venue={v} priority={i < 4} />
        ))}
      </div>
      <Pagination
        meta={meta}
        label="venues"
        hrefFor={(page) => {
          const q = venueSearchQuery({ ...search, page });
          return q ? `/venues?${q}` : "/venues";
        }}
      />
    </div>
  );
}
