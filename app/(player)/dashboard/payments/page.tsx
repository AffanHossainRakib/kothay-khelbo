import { CreditCardIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { type Column, DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  listHref,
  readListParams,
  StatusTabs,
} from "@/components/shared/StatusTabs";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { authFetchPage } from "@/lib/auth/session";
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { Payment } from "@/types/payment";

export const metadata: Metadata = { title: "Payments" };

const TABS = [
  { status: "", label: "All" },
  { status: "PAID", label: "Paid" },
  { status: "PENDING", label: "Pending" },
  { status: "FAILED", label: "Failed" },
  { status: "CANCELLED", label: "Cancelled" },
  { status: "REFUNDED", label: "Refunded" },
] as const;

const BASE = "/dashboard/payments";

const COLUMNS: Column<Payment>[] = [
  {
    header: "Transaction",
    cell: (p) => <span className="font-mono text-xs">{p.tranId}</span>,
  },
  {
    header: "Booking",
    cell: (p) => (
      <>
        <div className="font-medium">{p.booking.field.venue.name}</div>
        <div className="text-muted-foreground tabular-nums">
          {formatDate(dateAtNoon(p.booking.date))} ·{" "}
          {formatHourRange(p.booking.startHour, p.booking.hours)}
        </div>
      </>
    ),
  },
  {
    header: "Amount",
    className: "text-right tabular-nums",
    cell: (p) => formatMoney(p.amount),
  },
  { header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
  {
    header: "Date",
    className: "tabular-nums",
    cell: (p) => formatDate(p.paidAt ?? p.createdAt),
  },
];

export default function PlayerPaymentsPage({
  searchParams,
}: PageProps<"/dashboard/payments">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments"
        description="Every payment attempt for your bookings."
      />
      <Suspense fallback={<TableSkeleton />}>
        <Payments searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Payments({
  searchParams,
}: Pick<PageProps<"/dashboard/payments">, "searchParams">) {
  const { status, page } = readListParams(await searchParams, TABS);
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  const { data, meta } = await authFetchPage<Payment>(`/payments/my?${query}`);

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs
        tabs={TABS}
        current={status}
        hrefFor={(s) => listHref(BASE, { status: s })}
      />
      {data.length === 0 ? (
        <EmptyState
          icon={CreditCardIcon}
          title={status ? "Nothing here" : "No payments yet"}
          description={
            status
              ? "No payments with this status."
              : "When you pay for a booking, the payment shows up here."
          }
          action={
            <Button asChild>
              <Link href="/venues">Find a venue</Link>
            </Button>
          }
        />
      ) : (
        <DataTable
          caption="Your payments"
          columns={COLUMNS}
          rows={data}
          rowKey={(p) => p.id}
        />
      )}
      <Pagination
        meta={meta}
        hrefFor={(p) => listHref(BASE, { status, page: p })}
        label="payments"
      />
    </div>
  );
}
