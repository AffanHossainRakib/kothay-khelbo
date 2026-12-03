import { CalendarDaysIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { type Column, DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetch } from "@/lib/auth/session";
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { OwnerStats } from "@/types/stats";

export const metadata: Metadata = { title: "Owner overview" };

type Row = OwnerStats["today"]["schedule"][number];

const COLUMNS: Column<Row>[] = [
  {
    header: "Time",
    className: "tabular-nums",
    cell: (b) => formatHourRange(b.startHour, b.hours),
  },
  {
    header: "Venue and field",
    cell: (b) => `${b.field.venue.name} · ${b.field.name}`,
  },
  {
    header: "Player",
    cell: (b) => (
      <>
        <div>{b.player.profile?.name ?? "Player"}</div>
        {b.player.profile?.phone && (
          <a
            href={`tel:${b.player.profile.phone}`}
            className="text-muted-foreground hover:underline"
          >
            {b.player.profile.phone}
          </a>
        )}
      </>
    ),
  },
  { header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
];

export default function OwnerOverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Overview"
        description="Today's games across your venues and this month's earnings."
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview />
      </Suspense>
    </div>
  );
}

async function Overview() {
  const s = await authFetch<OwnerStats>("/stats/owner");
  const month = s.thisMonth;
  const attention = [
    s.attention.toMark > 0 && {
      text: `${s.attention.toMark} paid ${s.attention.toMark === 1 ? "game needs" : "games need"} marking as played or no-show`,
      href: "/owner/bookings?status=CONFIRMED",
    },
    s.attention.pendingVenues > 0 && {
      text: `${s.attention.pendingVenues} ${s.attention.pendingVenues === 1 ? "venue is" : "venues are"} waiting for admin approval`,
      href: "/owner/venues",
    },
  ].filter((a): a is { text: string; href: string } => Boolean(a));

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Games today"
          value={String(s.today.schedule.length)}
          hint={formatDate(dateAtNoon(s.today.date))}
        />
        <StatCard
          label="Bookings this month"
          value={String(month?.bookings ?? 0)}
        />
        <StatCard
          label="Net this month"
          value={formatMoney(month?.net ?? 0)}
          hint="After commission"
        />
        <StatCard label="Live venues" value={String(s.attention.liveVenues)} />
      </div>

      {attention.length > 0 && (
        <section className="flex flex-col gap-2 rounded-xl border p-4">
          <h2 className="font-semibold">Needs your attention</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {attention.map((a) => (
              <li key={a.text}>
                <Link href={a.href} className="hover:underline">
                  {a.text}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">Today's schedule</h2>
        {s.today.schedule.length ? (
          <DataTable
            caption="Today's games"
            columns={COLUMNS}
            rows={s.today.schedule}
            rowKey={(b) => b.id}
          />
        ) : (
          <EmptyState
            icon={CalendarDaysIcon}
            title="No games today"
            description="Paid bookings for today show up here with the player's phone number."
          />
        )}
      </section>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}
