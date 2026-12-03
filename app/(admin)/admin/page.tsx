import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatusTabs } from "@/components/shared/StatusTabs";
import { Skeleton } from "@/components/ui/skeleton";
import type { StatsRange } from "@/types/stats";
import { AdminOverview } from "./_components/AdminOverview";
import { CreateAdminDialog } from "./_components/CreateAdminDialog";

export const metadata: Metadata = { title: "Admin dashboard" };

const RANGES = [
  { status: "7d", label: "7 days" },
  { status: "30d", label: "30 days" },
  { status: "12m", label: "12 months" },
] as const;

// The range is in the URL (?range=12m), so every view has its own link.
export default function AdminDashboardPage({
  searchParams,
}: PageProps<"/admin">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Bookings, revenue and what's waiting for review."
        actions={<CreateAdminDialog />}
      />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Dashboard({
  searchParams,
}: Pick<PageProps<"/admin">, "searchParams">) {
  const { range: raw } = await searchParams;
  const range: StatsRange =
    RANGES.find((r) => r.status === raw)?.status ?? "30d";
  return (
    <div className="flex flex-col gap-6">
      <StatusTabs
        tabs={RANGES}
        current={range}
        hrefFor={(r) => (r === "30d" ? "/admin" : `/admin?range=${r}`)}
      />
      <AdminOverview range={range} />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-9 w-64" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-80 lg:col-span-3" />
        <Skeleton className="h-80 lg:col-span-2" />
      </div>
    </div>
  );
}
