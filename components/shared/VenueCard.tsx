import { StarIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatHour, formatHourRange, formatMoney } from "@/lib/format";
import type { VenueCard as VenueCardData } from "@/types/venue";

// The grid every list of venue cards uses (1 column on phones, 4 on wide screens).
export const VENUE_GRID =
  "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

// Photo-led listing card (DESIGN.md): photo with a white tag pill, name and
// rating, area and sports, price, and the opening hours as an outlined chip.
// The whole card is one link.
export function VenueCard({
  venue,
  priority = false,
}: {
  venue: VenueCardData;
  priority?: boolean;
}) {
  const photo = venue.photos[0];
  // Late closing is what players look for at night; otherwise the field count.
  const tag =
    venue.closeHour > 24
      ? `Open till ${formatHour(venue.closeHour)}`
      : venue.fieldCount > 1
        ? `${venue.fieldCount} fields`
        : null;

  return (
    <Link
      href={`/venues/${venue.id}`}
      className="group flex flex-col gap-3 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-[20/19] overflow-hidden rounded-xl bg-muted">
        {photo && (
          <Image
            src={photo.url}
            alt={`${venue.name}, ${venue.area.name}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        )}
        {tag && (
          <span className="absolute top-3 left-3 rounded-full bg-background px-2.5 py-1 text-xs font-bold text-foreground">
            {tag}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15px] leading-snug font-bold">{venue.name}</h3>
          {venue.ratingCount > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-sm tabular-nums">
              <StarIcon aria-hidden className="size-3.5 fill-current" />
              {venue.ratingAvg.toFixed(1)}
              <span className="sr-only">
                out of 5, {venue.ratingCount} reviews
              </span>
            </span>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {venue.area.name} · {venue.sports.join(", ")}
        </p>
        {venue.minPrice !== null && (
          <p className="mt-1 text-[15px]">
            <span className="text-muted-foreground">from </span>
            <span className="font-bold tabular-nums">
              {formatMoney(venue.minPrice)}
            </span>{" "}
            per hour
          </p>
        )}
        <p className="mt-2">
          <span className="inline-flex rounded-full border border-input px-2.5 py-1 text-xs font-bold tabular-nums">
            {formatHourRange(venue.openHour, venue.closeHour - venue.openHour)}
          </span>
        </p>
      </div>
    </Link>
  );
}
