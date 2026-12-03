import Link from "next/link";
import { connection } from "next/server";
import { VENUE_GRID, VenueCard } from "@/components/shared/VenueCard";
import { dateAtNoon, todayInDhaka } from "@/lib/dhaka-date";
import { formatDate } from "@/lib/format";
import { searchVenues } from "@/lib/venues";

// The page's h1. Also the Suspense fallback's heading, so it never jumps.
export function FreeTodayHeading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <div className="flex flex-col gap-1">
        <h1
          id="free-today"
          className="text-[26px] leading-tight font-bold tracking-[-0.01em] text-balance"
        >
          Free today at turfs across Dhaka
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Football, futsal, cricket and badminton venues with hours still open.
          Book an hour and pay online with bKash, Nagad or card.
        </p>
      </div>
      {children}
    </div>
  );
}

// Live: venues that still have a free hour later today. Rendered per request
// (connection()), never cached, inside the home page's <Suspense>.
export async function FreeToday() {
  await connection();
  const today = todayInDhaka();
  const { data, meta } = await searchVenues({ date: today, sort: "rating" }, 8);

  return (
    <section aria-labelledby="free-today" className="flex flex-col gap-6">
      <FreeTodayHeading>
        <p className="text-[15px] text-muted-foreground tabular-nums">
          {formatDate(dateAtNoon(today))} · {meta.total}{" "}
          {meta.total === 1 ? "venue" : "venues"}
          {meta.total > data.length && (
            <>
              {" · "}
              <Link
                href={`/venues?date=${today}`}
                className="font-semibold text-foreground underline"
              >
                See all
              </Link>
            </>
          )}
        </p>
      </FreeTodayHeading>
      {data.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          Every venue is full for the rest of today.{" "}
          <Link
            href="/venues"
            className="font-semibold text-foreground underline"
          >
            Look at tomorrow
          </Link>
          .
        </p>
      ) : (
        <div className={VENUE_GRID}>
          {data.map((v, i) => (
            <VenueCard key={v.id} venue={v} priority={i < 4} />
          ))}
        </div>
      )}
    </section>
  );
}
