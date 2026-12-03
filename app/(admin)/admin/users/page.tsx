import { UsersIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { UserAvatar } from "@/components/account/UserAvatar";
import { type Column, DataTable } from "@/components/shared/DataTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { listHref } from "@/components/shared/StatusTabs";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetchPage } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import type { SessionUser } from "@/types/user";
import { CreateAdminDialog } from "../_components/CreateAdminDialog";
import { UserActions } from "./_components/UserActions";
import { UsersToolbar } from "./_components/UsersToolbar";

export const metadata: Metadata = { title: "Users" };

type UserRow = SessionUser & { isDemo: boolean };

const ROLE: Record<string, string> = {
  PLAYER: "Player",
  OWNER: "Owner",
  ADMIN: "Admin",
};

const COLUMNS: Column<UserRow>[] = [
  {
    header: "Name",
    cell: (u) => (
      <div className="flex items-center gap-3">
        <UserAvatar
          name={u.profile?.name ?? u.email}
          photoUrl={u.profile?.photoUrl ?? null}
          className="size-8"
        />
        <div>
          <div className="font-medium">
            {u.profile?.name ?? "No name"}{" "}
            {u.isDemo && <Badge variant="secondary">Demo</Badge>}
          </div>
          <div className="text-muted-foreground">{u.email}</div>
        </div>
      </div>
    ),
  },
  { header: "Role", cell: (u) => ROLE[u.role] },
  { header: "Status", cell: (u) => <StatusBadge status={u.status} /> },
  {
    header: "Joined",
    className: "tabular-nums",
    cell: (u) => formatDate(u.createdAt),
  },
  {
    header: <span className="sr-only">Actions</span>,
    cell: (u) => (u.isDemo ? null : <UserActions user={u} />),
  },
];

const KEYS = ["searchTerm", "role", "status"] as const;

export default function AdminUsersPage({
  searchParams,
}: PageProps<"/admin/users">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Users"
        description="Players, owners and admins. Suspending logs a user out everywhere."
        actions={<CreateAdminDialog />}
      />
      <Suspense fallback={<Skeleton className="h-9 w-full max-w-2xl" />}>
        <UsersToolbar />
      </Suspense>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Users searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Users({
  searchParams,
}: Pick<PageProps<"/admin/users">, "searchParams">) {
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
  const { data, meta } = await authFetchPage<UserRow>(`/users?${query}`);

  return (
    <div className="flex flex-col gap-4">
      {data.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description="Try another name or email, or clear the filters."
        />
      ) : (
        <DataTable
          caption="Users"
          columns={COLUMNS}
          rows={data}
          rowKey={(u) => u.id}
        />
      )}
      <Pagination
        meta={meta}
        hrefFor={(p) => listHref("/admin/users", { ...filters, page: p })}
        label="users"
      />
    </div>
  );
}
