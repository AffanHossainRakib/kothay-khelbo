import { StarIcon } from "lucide-react";
import { UserAvatar } from "@/components/account/UserAvatar";
import { formatDate } from "@/lib/format";
import { getVenueReviews } from "@/lib/venues";

// The six newest reviews. Cached with the venue (tag venue:<id>), cleared
// when a player posts a review.
export async function VenueReviews({ venueId }: { venueId: string }) {
  const { data, meta } = await getVenueReviews(venueId);
  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No reviews yet. Players can review a venue after they've played there.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <ul className="grid gap-3 sm:grid-cols-2">
        {data.map((r) => {
          const name = r.player.profile?.name ?? "Player";
          return (
            <li
              key={r.id}
              className="flex flex-col gap-2 rounded-xl border p-4"
            >
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={name}
                  photoUrl={r.player.profile?.photoUrl ?? null}
                  className="size-8"
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold">{name}</span>
                  <span className="text-xs text-muted-foreground">
                    {r.booking.field.name} · {formatDate(r.createdAt)}
                  </span>
                </div>
              </div>
              <p
                className="flex gap-0.5"
                role="img"
                aria-label={`${r.rating} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon
                    key={n}
                    aria-hidden
                    className={
                      n <= r.rating
                        ? "size-4 fill-foreground text-foreground"
                        : "size-4 text-muted-foreground"
                    }
                  />
                ))}
              </p>
              {r.comment && <p className="text-[15px]">{r.comment}</p>}
            </li>
          );
        })}
      </ul>
      {meta && meta.total > data.length && (
        <p className="text-sm text-muted-foreground tabular-nums">
          Showing the newest {data.length} of {meta.total} reviews.
        </p>
      )}
    </div>
  );
}
