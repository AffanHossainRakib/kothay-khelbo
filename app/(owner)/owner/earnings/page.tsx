import type { Metadata } from "next";
import { Suspense } from "react";
import { type Column, DataTable } from "@/components/shared/DataTable";
import { PageHeader } from "@/components/shared/PageHeader";
import { SimpleBarChart } from "@/components/shared/SimpleBarChart";
import { StatCard } from "@/components/shared/StatCard";
import { StatusTabs } from "@/components/shared/StatusTabs";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetch } from "@/lib/auth/session";
import { formatBucket, formatMoney } from "@/lib/format";
import type { MonthEarnings, OwnerStats } from "@/types/stats";

export const metadata: Metadata = { title: "Earnings" };

const COLUMNS: Column<MonthEarnings>[] = [
  { header: "Month", cell: (m) => formatBucket(m.key) },
  {
    header: "Bookings",
    className: "text-right tabular-nums",
    cell: (m) => m.bookings,
  },
  {
    header: "Gross",
    className: "text-right tabular-nums",
    cell: (m) => formatMoney(m.gross),
  },
  {
    header: "Commission",
    className: "text-right tabular-nums",
    cell: (m) => formatMoney(m.commission),
  },
  {
    header: "Net to you",
    className: "text-right tabular-nums font-medium",
    cell: (m) => formatMoney(m.net),
  },
];

// Commission uses the rate saved on each payment, not today's rate.
export default function OwnerEarningsPage({
  searchParams,
}: PageProps<"/owner/earnings">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Earnings"
        description="Paid bookings, the platform's commission and what you keep, by month."
      />
      <Suspense fallback={<Skeleton className="h-[32rem]" />}>
        <Earnings searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Earnings({
  searchParams,
}: Pick<PageProps<"/owner/earnings">, "searchParams">) {
  const { year: raw } = await searchParams;
  const s = await authFetch<OwnerStats>(
    `/stats/owner${typeof raw === "string" && /^\d{4}$/.test(raw) ? `?year=${raw}` : ""}`,
  );
  // This year and the two before it.
  const now = new Date().getFullYear();
  const years = [now, now - 1, now - 2].map((y) => ({
    status: String(y),
    label: String(y),
  }));

  return (
    <div className="flex flex-col gap-6">
      <StatusTabs
        tabs={years}
        current={String(s.year)}
        hrefFor={(y) =>
          y === String(now) ? "/owner/earnings" : `/owner/earnings?year=${y}`
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Paid bookings" value={String(s.totals.bookings)} />
        <StatCard label="Gross" value={formatMoney(s.totals.gross)} />
        <StatCard label="Commission" value={formatMoney(s.totals.commission)} />
        <StatCard label="Net to you" value={formatMoney(s.totals.net)} />
      </div>
      <section className="flex min-w-0 flex-col gap-3 rounded-xl border p-4">
        <h2 className="font-semibold">Net earnings by month</h2>
        <SimpleBarChart
          label="Net"
          money
          data={s.byMonth.map((m) => ({
            name: formatBucket(m.key),
            value: m.net,
          }))}
        />
      </section>
      <DataTable
        caption={`Earnings by month, ${s.year}`}
        columns={COLUMNS}
        rows={s.byMonth}
        rowKey={(m) => m.key}
      />
    </div>
  );
}
