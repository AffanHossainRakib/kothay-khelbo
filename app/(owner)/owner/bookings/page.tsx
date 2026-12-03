import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { ListSkeleton } from "@/components/shared/skeletons";
import { authFetch } from "@/lib/auth/session";
import type { OwnerVenueCard } from "@/types/venue";
import { OwnerBookings } from "./_components/OwnerBookings";

export const metadata: Metadata = { title: "Bookings" };

export default function OwnerBookingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bookings"
        description="Every booking at your venues. After a game starts, mark it played or a no-show."
      />
      <Suspense fallback={<ListSkeleton rows={5} />}>
        <WithVenues />
      </Suspense>
    </div>
  );
}

async function WithVenues() {
  const venues = await authFetch<OwnerVenueCard[]>("/venues/my");
  return (
    <OwnerBookings venues={venues.map((v) => ({ id: v.id, name: v.name }))} />
  );
}
