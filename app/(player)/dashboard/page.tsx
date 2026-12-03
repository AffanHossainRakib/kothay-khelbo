import { CalendarDaysIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { StatusTabs } from "@/components/shared/StatusTabs";
import { CardGridSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { authFetchPage } from "@/lib/auth/session";
import type { Booking } from "@/types/booking";
import { BookingCard } from "./_components/BookingCard";

export const metadata: Metadata = { title: "My bookings" };

const TABS = [
  { status: "", label: "All" },
  { status: "PENDING_PAYMENT", label: "Unpaid" },
  { status: "CONFIRMED", label: "Upcoming" },
  { status: "COMPLETED", label: "Played" },
  { status: "CANCELLED", label: "Cancelled" },
  { status: "EXPIRED", label: "Expired" },
] as const;

type Status = (typeof TABS)[number]["status"];

// Status tab and page are in the URL (?status=CONFIRMED&page=2).
export default function PlayerBookingsPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My bookings"
        description="Upcoming games, unpaid holds and past bookings."
      />
      <Suspense fallback={<CardGridSkeleton count={3} />}>
        <Bookings searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Bookings({
  searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) {
  const params = await searchParams;
  const status: Status = TABS.some((t) => t.status === params.status)
    ? (params.status as Status)
    : "";
  const page = Math.max(1, Number(params.page) || 1);
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  const { data, meta } = await authFetchPage<Booking>(`/bookings/my?${query}`);
  const href = (s: Status, p = 1) => {
    const q = new URLSearchParams();
    if (s) q.set("status", s);
    if (p > 1) q.set("page", String(p));
    return `/dashboard${q.size ? `?${q}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <StatusTabs
        tabs={TABS}
        current={status}
        hrefFor={(s) => href(s as Status)}
      />

      {data.length === 0 ? (
        <EmptyState
          icon={CalendarDaysIcon}
          title={status ? "Nothing here" : "No bookings yet"}
          description={
            status
              ? "No bookings with this status."
              : "Book a turf and it shows up here with its time, payment and status."
          }
          action={
            <Button asChild>
              <Link href="/venues">Find a venue</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((b, i) => (
            <BookingCard key={b.id} booking={b} eager={i < 3} />
          ))}
        </ul>
      )}
      <Pagination
        meta={meta}
        hrefFor={(p) => href(status, p)}
        label="bookings"
      />
    </div>
  );
}
