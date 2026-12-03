"use client";

import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatHourRange, formatMoney } from "@/lib/format";
import type { AdminVenue } from "@/types/venue";
import { ApprovalActions } from "./ApprovalActions";

// Everything the admin needs to decide: owner contact, location, hours,
// photos and field prices, then approve or reject with a reason.
export function VenueReviewPanel({ venue }: { venue: AdminVenue }) {
  const owner = venue.owner;
  return (
    <section
      aria-label={`Review ${venue.name}`}
      className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6 lg:sticky lg:top-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-bold">{venue.name}</h2>
          <p className="text-sm break-words text-muted-foreground">
            {owner.profile?.name} · {owner.email}
            {owner.profile?.phone && ` · ${owner.profile.phone}`}
          </p>
        </div>
        <StatusBadge status={venue.status} />
      </div>

      <ul className="grid grid-cols-3 gap-2">
        {venue.photos.map((p, i) => (
          <li
            key={p.url}
            className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted"
          >
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block size-full"
            >
              <Image
                src={p.url}
                alt={`${venue.name}, photo ${i + 1} (opens full size)`}
                fill
                sizes="180px"
                className="object-cover"
              />
            </a>
          </li>
        ))}
      </ul>

      <dl className="grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="text-muted-foreground">Address</dt>
        <dd>
          {venue.address}, {venue.area.name}
          {venue.mapUrl && (
            <>
              {" · "}
              <a
                href={venue.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-foreground underline hover:text-muted-foreground"
              >
                Map
              </a>
            </>
          )}
        </dd>
        <dt className="text-muted-foreground">Hours</dt>
        <dd className="tabular-nums">
          {formatHourRange(venue.openHour, venue.closeHour - venue.openHour)}
        </dd>
        <dt className="text-muted-foreground">Fields</dt>
        <dd>
          <ul>
            {venue.fields.map((f) => (
              <li key={f.id} className="tabular-nums">
                {f.name} · {f.sport.name} · {formatMoney(f.basePrice)} /{" "}
                {formatMoney(f.peakPrice)} peak
              </li>
            ))}
          </ul>
        </dd>
        {venue.facilities.length > 0 && (
          <>
            <dt className="text-muted-foreground">Facilities</dt>
            <dd>{venue.facilities.join(", ")}</dd>
          </>
        )}
        {venue.description && (
          <>
            <dt className="text-muted-foreground">Description</dt>
            <dd>{venue.description}</dd>
          </>
        )}
        {venue.status === "REJECTED" && venue.rejectionReason && (
          <>
            <dt className="text-muted-foreground">Rejected because</dt>
            <dd className="text-destructive">{venue.rejectionReason}</dd>
          </>
        )}
      </dl>

      {venue.status === "APPROVED" && (
        <Link
          href={`/venues/${venue.id}`}
          className="text-sm font-semibold text-foreground underline hover:text-muted-foreground"
        >
          View public page
        </Link>
      )}
      <ApprovalActions
        id={venue.id}
        path={`/venues/${venue.id}/approval`}
        subject={venue.name}
        status={venue.status}
      />
    </section>
  );
}
