import Link from "next/link";
import type { Area } from "@/types/venue";

// Real counts of approved venues per area, straight from GET /areas, as a
// wrapping row of outlined pills (links into the search).
export function AreaGrid({ areas }: { areas: Area[] }) {
  return (
    <ul className="flex flex-wrap gap-2.5">
      {areas.map((a) => (
        <li key={a.slug}>
          <Link
            href={`/venues?area=${a.slug}`}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-input px-5 outline-none transition-colors hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="font-semibold">{a.name}</span>
            <span className="text-sm text-muted-foreground tabular-nums">
              {a.venueCount === 0
                ? "no venues yet"
                : `${a.venueCount} ${a.venueCount === 1 ? "venue" : "venues"}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
