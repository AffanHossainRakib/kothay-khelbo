import { HistoryIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { type Column, DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { listHref } from "@/components/shared/StatusTabs";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetchPage } from "@/lib/auth/session";
import { formatClock, formatDate } from "@/lib/format";
import type { AuditLog } from "@/types/stats";
import { AuditToolbar } from "./_components/AuditToolbar";
import { AUDIT_ACTIONS, describeMeta } from "./_config/actions";

export const metadata: Metadata = { title: "Audit logs" };

const COLUMNS: Column<AuditLog>[] = [
  {
    header: "When",
    className: "tabular-nums",
    cell: (l) => (
      <>
        <div>{formatDate(l.createdAt)}</div>
        <div className="text-muted-foreground">{formatClock(l.createdAt)}</div>
      </>
    ),
  },
  {
    header: "Who",
    cell: (l) => (
      <>
        <div className="font-medium">
          {l.actor.profile?.name ?? l.actor.email}
        </div>
        <div className="text-muted-foreground">{l.actor.email}</div>
      </>
    ),
  },
  {
    header: "Action",
    cell: (l) => (
      <Badge variant="secondary">{AUDIT_ACTIONS[l.action] ?? l.action}</Badge>
    ),
  },
  {
    header: "Details",
    cell: (l) => (
      <>
        <div>{l.entity}</div>
        <div className="max-w-72 truncate text-muted-foreground">
          {describeMeta(l.meta)}
        </div>
      </>
    ),
  },
];

const KEYS = ["action", "from", "to"] as const;

// Every approval, role change, cancellation, refund and commission change.
// Rows are never edited.
export default function AuditLogsPage({
  searchParams,
}: PageProps<"/admin/audit-logs">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Audit logs"
        description="Who did what and when: approvals, role changes, cancellations, refunds and commission changes."
      />
      <Suspense fallback={<Skeleton className="h-16 w-full max-w-2xl" />}>
        <AuditToolbar />
      </Suspense>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Logs searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Logs({
  searchParams,
}: Pick<PageProps<"/admin/audit-logs">, "searchParams">) {
  const params = await searchParams;
  const filters: Record<string, string> = {};
  for (const k of KEYS) {
    const v = params[k];
    if (typeof v === "string" && v) filters[k] = v;
  }
  const page = Math.max(1, Number(params.page) || 1);
  const query = new URLSearchParams({
    ...filters,
    page: String(page),
    limit: "20",
  });
  const { data, meta } = await authFetchPage<AuditLog>(`/audit-logs?${query}`);

  return (
    <div className="flex flex-col gap-4">
      {data.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title="No matching entries"
          description="Nothing was logged for these filters. Try another action or a wider date range."
        />
      ) : (
        <DataTable
          caption="Audit log"
          columns={COLUMNS}
          rows={data}
          rowKey={(l) => l.id}
        />
      )}
      <Pagination
        meta={meta}
        hrefFor={(p) => listHref("/admin/audit-logs", { ...filters, page: p })}
        label="entries"
      />
    </div>
  );
}
