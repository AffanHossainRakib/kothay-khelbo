"use client";

import { formatDate } from "@/lib/format";
import type { AdminVenue } from "@/types/venue";
import { ReviewBoard } from "./ReviewBoard";
import { VenueReviewPanel } from "./VenueReviewPanel";

export function VenueReviewBoard({
  venues,
  status,
}: {
  venues: AdminVenue[];
  status: string;
}) {
  return (
    <ReviewBoard
      items={venues}
      title={(v) => v.name}
      subtitle={(v) =>
        `${v.owner.profile?.name ?? v.owner.email} · ${v.area.name} · sent ${formatDate(v.updatedAt)}`
      }
      panel={(v) => <VenueReviewPanel venue={v} />}
      emptyTitle={status === "PENDING" ? "Nothing to review" : "No venues here"}
      emptyText={
        status === "PENDING"
          ? "New and edited venues appear here when owners submit them."
          : "Venues with this status will be listed here."
      }
    />
  );
}
