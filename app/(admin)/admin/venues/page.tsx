import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { ListSkeleton } from "@/components/shared/skeletons";
import { authFetchPage } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import type { OwnerApplication } from "@/types/owner-application";
import type { AdminVenue } from "@/types/venue";
import { ApplicationBoard } from "./_components/ApplicationBoard";
import { VenueReviewBoard } from "./_components/VenueReviewBoard";

export const metadata: Metadata = { title: "Venues and applications" };

const TABS = [
  { tab: "applications", label: "Owner applications" },
  { tab: "venues", label: "Venues" },
] as const;

const FILTERS = [
  { status: "PENDING", label: "Pending" },
  { status: "APPROVED", label: "Approved" },
  { status: "REJECTED", label: "Rejected" },
  { status: "", label: "All" },
] as const;

type Tab = (typeof TABS)[number]["tab"];
type Status = (typeof FILTERS)[number]["status"];

// Tab, status filter and page all live in the URL (?tab=venues&status=PENDING&page=2).
export default function AdminVenuesPage({
  searchParams,
}: PageProps<"/admin/venues">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Venues and applications"
        description="New owners apply here; new and edited venues wait for review. Only approved venues are shown to players."
      />
      <Suspense fallback={<ListSkeleton rows={5} />}>
        <Queue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Queue({
  searchParams,
}: Pick<PageProps<"/admin/venues">, "searchParams">) {
  const params = await searchParams;
  const tab: Tab = params.tab === "venues" ? "venues" : "applications";
  const raw = typeof params.status === "string" ? params.status : "PENDING";
  const status: Status = FILTERS.some((f) => f.status === raw)
    ? (raw as Status)
    : "PENDING";
  const page = Math.max(1, Number(params.page) || 1);

  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  const href = (next: { tab?: Tab; status?: Status; page?: number }) => {
    const q = new URLSearchParams({
      tab: next.tab ?? tab,
      status: next.status ?? status,
    });
    if (next.page && next.page > 1) q.set("page", String(next.page));
    return `/admin/venues?${q}`;
  };

  let board: React.ReactNode;
  if (tab === "applications") {
    const { data, meta } = await authFetchPage<OwnerApplication>(
      `/owner-applications?${query}`,
    );
    board = (
      <>
        <ApplicationBoard
          key={`${status}-${page}`}
          applications={data}
          status={status}
        />
        <Pagination
          meta={meta}
          hrefFor={(p) => href({ page: p })}
          label="applications"
        />
      </>
    );
  } else {
    const { data, meta } = await authFetchPage<AdminVenue>(
      `/venues/admin?${query}`,
    );
    board = (
      <>
        <VenueReviewBoard
          key={`${status}-${page}`}
          venues={data}
          status={status}
        />
        <Pagination
          meta={meta}
          hrefFor={(p) => href({ page: p })}
          label="venues"
        />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <nav
        aria-label="Sections"
        className="inline-flex w-fit gap-1 rounded-lg bg-muted p-1"
      >
        {TABS.map((t) => (
          <Link
            key={t.tab}
            href={href({ tab: t.tab, status: "PENDING" })}
            aria-current={t.tab === tab ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
              t.tab === tab &&
                "bg-background font-medium text-foreground shadow-sm",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <nav
        aria-label="Filter by status"
        className="flex flex-wrap gap-x-6 border-b"
      >
        {FILTERS.map((f) => (
          <Link
            key={f.label}
            href={href({ status: f.status })}
            aria-current={f.status === status ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 border-transparent px-1 py-3 text-sm font-semibold text-muted-foreground outline-none hover:border-border hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
              f.status === status &&
                "border-foreground text-foreground hover:border-foreground",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {board}
    </div>
  );
}
