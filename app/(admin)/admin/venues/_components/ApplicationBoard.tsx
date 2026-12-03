"use client";

import Image from "next/image";
import Link from "next/link";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { OwnerApplication } from "@/types/owner-application";
import { ApprovalActions } from "./ApprovalActions";
import { ReviewBoard } from "./ReviewBoard";

export function ApplicationBoard({
  applications,
  status,
}: {
  applications: OwnerApplication[];
  status: string;
}) {
  return (
    <ReviewBoard
      items={applications}
      title={(a) => a.name}
      subtitle={(a) =>
        `${a.venueName} · ${a.area.name} · sent ${formatDate(a.createdAt)}`
      }
      panel={(a) => <ApplicationPanel application={a} />}
      emptyTitle={
        status === "PENDING"
          ? "No applications waiting"
          : "No applications here"
      }
      emptyText={
        status === "PENDING"
          ? "When a turf owner applies on the List your venue page, it shows up here."
          : "Applications with this status will be listed here."
      }
    />
  );
}

// Licence, venue photos, hours and field prices, then the decision.
function ApplicationPanel({
  application: a,
}: {
  application: OwnerApplication;
}) {
  const images = [
    {
      url: a.tradeLicenseUrl,
      alt: `Trade licence of ${a.name} (opens full size)`,
    },
    ...a.venuePhotos.map((p, i) => ({
      url: p.url,
      alt: `${a.venueName}, photo ${i + 1} (opens full size)`,
    })),
  ];

  return (
    <section
      aria-label={`Review application from ${a.name}`}
      className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6 lg:sticky lg:top-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-bold">{a.name}</h2>
          <p className="text-sm break-words text-muted-foreground">
            {a.email} · {a.phone}
          </p>
        </div>
        <StatusBadge status={a.status} />
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {images.map((img, i) => (
          <li key={img.url} className="flex flex-col gap-1">
            <a
              href={img.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative block aspect-4/3 overflow-hidden rounded-lg bg-muted"
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="160px"
                className="object-cover"
              />
            </a>
            <span className="text-xs text-muted-foreground">
              {i === 0 ? "Trade licence" : `Photo ${i}`}
            </span>
          </li>
        ))}
      </ul>

      <dl className="grid gap-3 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="text-muted-foreground">Licence no.</dt>
        <dd className="break-words">{a.tradeLicenseNumber}</dd>
        <dt className="text-muted-foreground">Venue</dt>
        <dd>
          <span className="font-medium">{a.venueName}</span> · {a.address},{" "}
          {a.area.name}
        </dd>
        <dt className="text-muted-foreground">Hours</dt>
        <dd className="tabular-nums">
          {formatHourRange(a.openHour, a.closeHour - a.openHour)}
        </dd>
        <dt className="text-muted-foreground">Fields</dt>
        <dd>
          <ul>
            {a.fields.map((f) => (
              <li key={f.name} className="tabular-nums">
                {f.name} · {f.sportName} · {formatMoney(f.basePrice)} /{" "}
                {formatMoney(f.peakPrice)} peak
              </li>
            ))}
          </ul>
        </dd>
        {a.facilities.length > 0 && (
          <>
            <dt className="text-muted-foreground">Facilities</dt>
            <dd>{a.facilities.join(", ")}</dd>
          </>
        )}
        {a.venueDescription && (
          <>
            <dt className="text-muted-foreground">Description</dt>
            <dd>{a.venueDescription}</dd>
          </>
        )}
        {a.status === "REJECTED" && a.rejectionReason && (
          <>
            <dt className="text-muted-foreground">Rejected because</dt>
            <dd className="text-destructive">{a.rejectionReason}</dd>
          </>
        )}
      </dl>

      {a.status === "APPROVED" && a.venueId && (
        <Link
          href={`/venues/${a.venueId}`}
          className="text-sm font-semibold text-foreground underline hover:text-muted-foreground"
        >
          View the venue's public page
        </Link>
      )}
      {a.status === "PENDING" && (
        <ApprovalActions
          id={a.id}
          path={`/owner-applications/${a.id}`}
          subject={a.venueName}
          status={a.status}
          approveLabel="Approve and create account"
          canTakeDown={false}
        />
      )}
    </section>
  );
}
