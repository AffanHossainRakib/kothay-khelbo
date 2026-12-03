import { BanknoteIcon } from "lucide-react";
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
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { Refund } from "@/types/refund";
import { RefundActions } from "./_components/RefundActions";

export const metadata: Metadata = { title: "Refund requests" };

// Pending first: it's the tab admins work through.
const TABS = [
  { status: "PENDING", label: "Pending" },
  { status: "APPROVED", label: "Approved" },
  { status: "REJECTED", label: "Rejected" },
  { status: "ALL", label: "All" },
] as const;

const BASE = "/admin/refunds";

const COLUMNS: Column<Refund>[] = [
  {
    header: "Player",
    cell: (r) => (
      <>
        <div className="font-medium">
          {r.booking.player.profile?.name ?? "No name"}
        </div>
        <div className="text-muted-foreground">{r.booking.player.email}</div>
      </>
    ),
  },
  {
    header: "Booking",
    cell: (r) => (
      <>
        <div>
          {r.booking.field.venue.name} · {r.booking.field.name}
        </div>
        <div className="text-muted-foreground tabular-nums">
          {formatDate(dateAtNoon(r.booking.date))} ·{" "}
          {formatHourRange(r.booking.startHour, r.booking.hours)}
        </div>
      </>
    ),
  },
  {
    header: "Why",
    cell: (r) =>
      r.booking.status === "CANCELLED" ? (
        <>
          <div>
            Cancelled{" "}
            {r.booking.cancelledAt && formatDate(r.booking.cancelledAt)}
          </div>
          <div className="max-w-56 truncate text-muted-foreground">
            {r.booking.cancelReason}
          </div>
        </>
      ) : (
        "Paid after the hold ended"
      ),
  },
  {
    header: "Amount",
    className: "text-right tabular-nums",
    cell: (r) => formatMoney(r.amount),
  },
  {
    header: "Status",
    cell: (r) => (
      <>
        <StatusBadge status={r.status} />
        {r.adminNote && (
          <div className="mt-1 max-w-56 truncate text-xs text-muted-foreground">
            {r.adminNote}
          </div>
        )}
      </>
    ),
  },
  {
    header: <span className="sr-only">Actions</span>,
    cell: (r) => (r.status === "PENDING" ? <RefundActions refund={r} /> : null),
  },
];

export default function AdminRefundsPage({
  searchParams,
}: PageProps<"/admin/refunds">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Refund requests"
        description="Approving marks the payment refunded. In the sandbox the money itself is returned by hand."
      />
      <Suspense fallback={<TableSkeleton />}>
        <Refunds searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Refunds({
  searchParams,
}: Pick<PageProps<"/admin/refunds">, "searchParams">) {
  const params = await searchParams;
  // No ?status= means the Pending tab.
  const { status: picked, page } = readListParams(
    { ...params, status: params.status ?? "PENDING" },
    TABS,
  );
  const status = picked || "PENDING";
  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (status !== "ALL") query.set("status", status);
  const { data, meta } = await authFetchPage<Refund>(`/refunds?${query}`);

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs
        tabs={TABS}
        current={status}
        hrefFor={(s) =>
          listHref(BASE, { status: s === "PENDING" ? undefined : s })
        }
      />
      {data.length === 0 ? (
        <EmptyState
          icon={BanknoteIcon}
          title={status === "PENDING" ? "Nothing to review" : "No refunds"}
          description={
            status === "PENDING"
              ? "Refund requests appear here when a player cancels 24 hours or more before their game."
              : "No refund requests with this status."
          }
        />
      ) : (
        <DataTable
          caption="Refund requests"
          columns={COLUMNS}
          rows={data}
          rowKey={(r) => r.id}
        />
      )}
      <Pagination
        meta={meta}
        hrefFor={(p) =>
          listHref(BASE, {
            status: status === "PENDING" ? undefined : status,
            page: p,
          })
        }
        label="refunds"
      />
    </div>
  );
}
