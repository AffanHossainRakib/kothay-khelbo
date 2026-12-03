import { MapPinnedIcon, PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { CardGridSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/lib/auth/session";
import { formatHourRange } from "@/lib/format";
import type { OwnerVenueCard } from "@/types/venue";

export const metadata: Metadata = { title: "My venues" };

export default function OwnerVenuesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My venues"
        description="Only approved venues are shown to players. A rejected venue shows the admin's reason; fix it and it goes back for review."
        actions={
          <Button asChild>
            <Link href="/owner/venues/new">
              <PlusIcon data-icon="inline-start" />
              Add venue
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<CardGridSkeleton count={3} />}>
        <VenueList />
      </Suspense>
    </div>
  );
}

async function VenueList() {
  const venues = await authFetch<OwnerVenueCard[]>("/venues/my");

  if (venues.length === 0) {
    return (
      <EmptyState
        icon={MapPinnedIcon}
        title="No venues yet"
        description="Add your first venue to start taking bookings."
        action={
          <Button asChild>
            <Link href="/owner/venues/new">Add venue</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {venues.map((v, i) => (
        <li
          key={v.id}
          className="flex flex-col overflow-hidden rounded-xl border bg-card"
        >
          <div className="relative aspect-4/3 bg-muted">
            {v.photos[0] && (
              <Image
                src={v.photos[0].url}
                alt=""
                fill
                loading={i < 3 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-medium">{v.name}</h2>
              <StatusBadge status={v.status} />
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
              {v.area.name} · {v.fieldCount}{" "}
              {v.fieldCount === 1 ? "field" : "fields"} ·{" "}
              {formatHourRange(v.openHour, v.closeHour - v.openHour)}
            </p>
            {v.status === "REJECTED" && v.rejectionReason && (
              <p className="text-sm text-destructive">
                Reason: {v.rejectionReason}
              </p>
            )}
            {v.status === "PENDING" && (
              <p className="text-sm text-muted-foreground">
                Waiting for an admin to review it.
              </p>
            )}
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              <Button
                asChild
                variant={v.status === "REJECTED" ? "default" : "outline"}
              >
                <Link href={`/owner/venues/${v.id}`}>
                  {v.status === "REJECTED" ? "Fix and resubmit" : "Manage"}
                </Link>
              </Button>
              {v.status === "APPROVED" && (
                <Button asChild variant="ghost">
                  <Link href={`/venues/${v.id}`}>View public page</Link>
                </Button>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
