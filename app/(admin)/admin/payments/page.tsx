import { ReceiptTextIcon } from "lucide-react";
import type { Metadata } from "next";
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
import { authFetchPage } from "@/lib/auth/session";
import { formatDate, formatMoney } from "@/lib/format";
import type { AdminPayment } from "@/types/payment";

export const metadata: Metadata = { title: "Payments" };

const TABS = [
  { status: "", label: "All" },
  { status: "PAID", label: "Paid" },
  { status: "PENDING", label: "Pending" },
  { status: "FAILED", label: "Failed" },
  { status: "CANCELLED", label: "Cancelled" },
  { status: "REFUNDED", label: "Refunded" },
] as const;

const BASE = "/admin/payments";

const COLUMNS: Column<AdminPayment>[] = [
  {
    header: "Transaction",
    cell: (p) => <span className="font-mono text-xs">{p.tranId}</span>,
  },
  {
    header: "Player",
    cell: (p) => (
      <>
        <div className="font-medium">
          {p.booking.player.profile?.name ?? "No name"}
        </div>
        <div className="text-muted-foreground">{p.booking.player.email}</div>
      </>
    ),
  },
  {
    header: "Venue",
    cell: (p) => (
      <>
        <div>{p.booking.field.venue.name}</div>
        <div className="text-muted-foreground">{p.booking.field.name}</div>
      </>
    ),
  },
  {
    header: "Amount",
    className: "text-right tabular-nums",
    cell: (p) => formatMoney(p.amount),
  },
  {
    header: "Commission",
    className: "text-right tabular-nums",
    cell: (p) => (
      <>
        {formatMoney(p.commission)}{" "}
        <span className="text-muted-foreground">({p.commissionPercent}%)</span>
      </>
    ),
  },
  {
    header: "Owner gets",
    className: "text-right tabular-nums",
    cell: (p) => formatMoney(p.ownerEarning),
  },
  { header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
  {
    header: "Date",
    className: "tabular-nums",
    cell: (p) => formatDate(p.paidAt ?? p.createdAt),
  },
];

// Amount, commission and owner earning are stored on each payment, at the
// rate that applied when it was paid.
export default function AdminPaymentsPage({
  searchParams,
}: PageProps<"/admin/payments">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments"
        description="All SSLCommerz payments, with the commission kept on each."
      />
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Payments searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Payments({
  searchParams,
}: Pick<PageProps<"/admin/payments">, "searchParams">) {
  const { status, page } = readListParams(await searchParams, TABS);
  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (status) query.set("status", status);
  const { data, meta } = await authFetchPage<AdminPayment>(
    `/payments?${query}`,
  );

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs
        tabs={TABS}
        current={status}
        hrefFor={(s) => listHref(BASE, { status: s })}
      />
      {data.length === 0 ? (
        <EmptyState
          icon={ReceiptTextIcon}
          title="No payments"
          description={
            status
              ? "No payments with this status."
              : "Payments appear here as soon as a player starts paying for a booking."
          }
        />
      ) : (
        <DataTable
          caption="Payments"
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
