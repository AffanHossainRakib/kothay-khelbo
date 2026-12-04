import { CheckIcon, ExternalLinkIcon, StarIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatHourRange, formatMoney } from "@/lib/format";
import { baseOpenGraph } from "@/lib/metadata";
import { getVenue } from "@/lib/venues";
import { BookingPanel, BookingPanelSkeleton } from "./_components/BookingPanel";
import { FieldsTable } from "./_components/FieldsTable";
import { VenueGallery } from "./_components/VenueGallery";
import { VenueReviews } from "./_components/VenueReviews";

// Venue info is cached (cacheTag "venue:<id>" in lib/venues.ts) and cleared
// when the owner or an admin changes it. The slot picker is live (per request).

export async function generateMetadata({
  params,
}: PageProps<"/venues/[id]">): Promise<Metadata> {
  const venue = await getVenue((await params).id);
  if (!venue) return { title: "Venue not found" };
  const description =
    venue.description ??
    `${venue.name} in ${venue.area.name}, Dhaka. See prices and book online.`;
  return {
    title: venue.name,
    description,
    openGraph: {
      ...baseOpenGraph,
      title: `${venue.name} | Kothay Khelbo`,
      description,
      // The venue's own cover photo; the site image when it has none.
      images: venue.photos[0]
        ? [{ url: venue.photos[0].url, alt: venue.name }]
        : baseOpenGraph.images,
    },
  };
}

// The page shell renders at once; the venue streams in behind a skeleton.
export default function VenuePage({ params }: PageProps<"/venues/[id]">) {
  return (
    <Suspense fallback={<VenueSkeleton />}>
      <Venue params={params} />
    </Suspense>
  );
}

function VenueSkeleton() {
  return (
    <div className="page-wrap flex flex-col gap-6 py-6 sm:py-8">
      <Skeleton className="h-4 w-56" />
      <Skeleton className="h-8 w-2/3 max-w-md" />
      <Skeleton className="aspect-[4/3] w-full rounded-xl md:aspect-[2/1]" />
      <div className="grid gap-12 lg:grid-cols-[1fr_24rem]">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-40 w-full" />
        </div>
        <BookingPanelSkeleton />
      </div>
    </div>
  );
}

async function Venue({ params }: Pick<PageProps<"/venues/[id]">, "params">) {
  const venue = await getVenue((await params).id);
  if (!venue) notFound();
  const hours = formatHourRange(
    venue.openHour,
    venue.closeHour - venue.openHour,
  );

  return (
    <div className="page-wrap flex flex-col gap-6 pt-6 pb-28 sm:pt-8 lg:pb-12">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/venues" className="hover:text-foreground">
              Venues
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link
              href={`/venues?area=${venue.area.slug}`}
              className="hover:text-foreground"
            >
              {venue.area.name}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-foreground">
            {venue.name}
          </li>
        </ol>
      </nav>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-[26px] leading-tight font-bold tracking-[-0.01em] text-balance">
          {venue.name}
        </h1>
        <p className="flex flex-wrap items-center gap-x-2 text-[15px]">
          {venue.ratingCount > 0 && (
            <>
              <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                <StarIcon aria-hidden className="size-4 fill-current" />
                {venue.ratingAvg.toFixed(1)} · {venue.ratingCount} reviews
              </span>
              <span aria-hidden>·</span>
            </>
          )}
          <span className="font-semibold">{venue.area.name}, Dhaka</span>
        </p>
      </div>

      <VenueGallery name={venue.name} photos={venue.photos} />

      <div className="grid items-start gap-12 lg:grid-cols-[1fr_24rem]">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className="text-[22px] font-bold">
              {[...new Set(venue.fields.map((f) => f.sport.name))].join(", ") ||
                "Venue"}{" "}
              in {venue.area.name}
            </h2>
            <p className="text-muted-foreground">
              {venue.address}
              {venue.mapUrl && (
                <>
                  {" · "}
                  <a
                    href={venue.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-foreground underline"
                  >
                    Open in Google Maps
                    <ExternalLinkIcon aria-hidden className="size-3.5" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </>
              )}
            </p>
            <ul className="flex flex-wrap gap-2">
              <li className="rounded-full border border-input px-3 py-1 text-sm font-semibold tabular-nums">
                Open {hours}, every day
              </li>
              <li className="rounded-full border border-input px-3 py-1 text-sm font-semibold tabular-nums">
                {venue.fields.length}{" "}
                {venue.fields.length === 1 ? "field" : "fields"}
              </li>
              {venue.minPrice !== null && (
                <li className="rounded-full border border-input px-3 py-1 text-sm font-semibold tabular-nums">
                  From {formatMoney(venue.minPrice)} per hour
                </li>
              )}
            </ul>
          </div>

          {venue.description && (
            <Section title="About">
              <p className="max-w-prose text-muted-foreground">
                {venue.description}
              </p>
            </Section>
          )}
          {venue.facilities.length > 0 && (
            <Section title="Facilities">
              <ul className="grid gap-3 sm:grid-cols-2">
                {venue.facilities.map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <CheckIcon aria-hidden className="size-5 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="Fields and prices">
            <FieldsTable fields={venue.fields} />
          </Section>
          {venue.rules && (
            <Section title="House rules">
              <p className="max-w-prose whitespace-pre-line text-muted-foreground">
                {venue.rules}
              </p>
            </Section>
          )}
          <Section title="Reviews">
            <VenueReviews venueId={venue.id} />
          </Section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-28">
          <Suspense fallback={<BookingPanelSkeleton />}>
            <BookingPanel venueId={venue.id} fields={venue.fields} />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 border-t pt-8">
      <h2 className="text-[22px] font-bold">{title}</h2>
      {children}
    </section>
  );
}
