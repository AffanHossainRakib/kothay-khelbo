import { Suspense } from "react";
import { SportTabLinks, SportTabs } from "@/components/shared/SportTabs";
import { CardGridSkeleton } from "@/components/shared/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { pageMetadata } from "@/lib/metadata";
import { parseVenueSearch, venueSearchQuery } from "@/lib/schemas/venue";
import { getAreas, getSports } from "@/lib/venues";
import { SearchToolbar } from "./_components/SearchToolbar";
import { VenueResults } from "./_components/VenueResults";

export const metadata = pageMetadata(
  "Find a venue",
  "Search football, futsal, cricket and badminton venues in Dhaka by area, sport and price.",
);

// Every filter, the sort, the search text and the page live in the URL.
// Sport tabs on top, then search/filters/sort, then the photo grid.
export default async function VenuesPage({
  searchParams,
}: PageProps<"/venues">) {
  const [areas, sports] = await Promise.all([getAreas(), getSports()]);

  return (
    <>
      <div className="border-b">
        <div className="page-wrap pt-4">
          <Suspense fallback={<SportTabLinks sports={sports} />}>
            <SportTabs sports={sports} />
          </Suspense>
        </div>
      </div>
      <div className="page-wrap flex flex-col gap-6 py-8">
        <h1 className="text-[26px] leading-tight font-bold tracking-[-0.01em]">
          Venues in Dhaka
        </h1>
        <Suspense
          fallback={<Skeleton className="h-12 w-full max-w-md rounded-full" />}
        >
          <SearchToolbar areas={areas} sports={sports} />
        </Suspense>
        <Suspense fallback={<CardGridSkeleton count={8} />}>
          <Results searchParams={searchParams} areas={areas} sports={sports} />
        </Suspense>
      </div>
    </>
  );
}

async function Results({
  searchParams,
  ...lists
}: {
  searchParams: PageProps<"/venues">["searchParams"];
} & Omit<React.ComponentProps<typeof VenueResults>, "search">) {
  const search = parseVenueSearch(await searchParams);
  // A new key per query shows the skeleton again while the next results load.
  return (
    <Suspense
      key={venueSearchQuery(search)}
      fallback={<CardGridSkeleton count={8} />}
    >
      <VenueResults search={search} {...lists} />
    </Suspense>
  );
}
