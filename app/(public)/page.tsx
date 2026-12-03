import Link from "next/link";
import { Suspense } from "react";
import { SportTabLinks } from "@/components/shared/SportTabs";
import { CardGridSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { getAreas, getSports } from "@/lib/venues";
import { AreaGrid } from "./_components/AreaGrid";
import { FreeToday, FreeTodayHeading } from "./_components/FreeToday";
import { SectionHead } from "./_components/SectionHead";

// Home (marketplace layout): the header holds the search; under it the sport
// tabs, then real venues with hours free today. Areas and sports are cached
// ("use cache" in lib/venues.ts); the venue lists are live and stream in.
export default async function HomePage() {
  const [areas, sports] = await Promise.all([getAreas(), getSports()]);

  return (
    <>
      <div className="border-b">
        <div className="page-wrap pt-4">
          <SportTabLinks sports={sports} />
        </div>
      </div>

      <div className="page-wrap flex flex-col gap-16 py-8 sm:py-10">
        <Suspense
          fallback={
            <section className="flex flex-col gap-6">
              <FreeTodayHeading />
              <CardGridSkeleton count={8} />
            </section>
          }
        >
          <FreeToday />
        </Suspense>

        <section aria-labelledby="areas" className="flex flex-col gap-5">
          <SectionHead
            id="areas"
            title="Browse by area"
            href="/venues"
            link="All venues"
          />
          <AreaGrid areas={areas} />
        </section>

        <section className="grid items-center gap-6 rounded-2xl bg-muted p-6 sm:p-10 md:grid-cols-[1fr_auto]">
          <div className="flex max-w-xl flex-col gap-3">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">
              Own a turf in Dhaka? Take bookings here.
            </h2>
            <p className="text-muted-foreground">
              Players pay online before they arrive. You block the hours you
              sell offline, mark no-shows, and see what you earn each month.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="justify-self-start bg-foreground text-background hover:bg-foreground/85 dark:hover:bg-foreground/85"
          >
            <Link href="/list-your-venue">Apply as an owner</Link>
          </Button>
        </section>
      </div>
    </>
  );
}
