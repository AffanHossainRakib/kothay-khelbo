import Link from "next/link";
import { type Column, DataTable } from "@/components/shared/DataTable";
import { SimpleBarChart } from "@/components/shared/SimpleBarChart";
import { StatCard } from "@/components/shared/StatCard";
import { authFetch } from "@/lib/auth/session";
import { formatMoney } from "@/lib/format";
import type { AdminStats, StatsRange } from "@/types/stats";
import { RevenueChart } from "./RevenueChart";

const PERIOD: Record<StatsRange, string> = {
  "7d": "previous 7 days",
  "30d": "previous 30 days",
  "12m": "previous 12 months",
};

// "+12% vs previous 30 days", or nothing when there's no earlier data.
function change(now: number, before: number, range: StatsRange) {
  if (before === 0) return undefined;
  const pct = Math.round(((now - before) / before) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}% vs ${PERIOD[range]}`;
}

const topColumns: Column<AdminStats["topVenues"][number]>[] = [
  {
    header: "Venue",
    cell: (v) => (
      <Link href={`/venues/${v.id}`} className="font-medium hover:underline">
        {v.name}
      </Link>
    ),
  },
  {
    header: "Bookings",
    className: "text-right tabular-nums",
    cell: (v) => v.bookings,
  },
  {
    header: "Revenue",
    className: "text-right tabular-nums",
    cell: (v) => formatMoney(v.revenue),
  },
];

export async function AdminOverview({ range }: { range: StatsRange }) {
  const s = await authFetch<AdminStats>(`/stats/admin?range=${range}`);
  const t = s.totals;
  const waiting = [
    {
      label: "Owner applications",
      count: s.waiting.pendingApplications,
      href: "/admin/venues",
    },
    {
      label: "Venues to review",
      count: s.waiting.pendingVenues,
      href: "/admin/venues",
    },
    {
      label: "Refund requests",
      count: s.waiting.pendingRefunds,
      href: "/admin/refunds",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Bookings"
          value={t.bookings.toLocaleString("en-IN")}
          hint={change(t.bookings, t.previousBookings, range)}
        />
        <StatCard
          label="Revenue"
          value={formatMoney(t.revenue)}
          hint={change(t.revenue, t.previousRevenue, range)}
        />
        <StatCard
          label="Commission"
          value={formatMoney(t.commission)}
          hint="Kept by the platform"
        />
        <StatCard
          label="Live venues"
          value={String(t.liveVenues)}
          hint={
            s.waiting.pendingVenues
              ? `${s.waiting.pendingVenues} waiting for review`
              : undefined
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="flex min-w-0 flex-col gap-3 rounded-xl border p-4 lg:col-span-3">
          <h2 className="font-semibold">Revenue per {s.unit}</h2>
          <RevenueChart series={s.series} />
        </section>
        <section className="flex min-w-0 flex-col gap-3 rounded-xl border p-4 lg:col-span-2">
          <h2 className="font-semibold">Bookings per area</h2>
          {s.perArea.length ? (
            <SimpleBarChart
              label="Bookings"
              data={s.perArea.map((a) => ({ name: a.area, value: a.bookings }))}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              No paid bookings in this period.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="flex min-w-0 flex-col gap-3 lg:col-span-3">
          <h2 className="font-semibold">Top venues</h2>
          {s.topVenues.length ? (
            <DataTable
              caption="Top venues by revenue"
              columns={topColumns}
              rows={s.topVenues}
              rowKey={(v) => v.id}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              No paid bookings in this period.
            </p>
          )}
        </section>
        <section className="flex flex-col gap-3 rounded-xl border p-4 lg:col-span-2">
          <h2 className="font-semibold">Waiting for you</h2>
          <ul className="flex flex-col divide-y">
            {waiting.map((w) => (
              <li key={w.label}>
                <Link
                  href={w.href}
                  className="flex items-center justify-between gap-3 py-2 text-sm hover:underline"
                >
                  {w.label}
                  <span className="font-semibold tabular-nums">{w.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
