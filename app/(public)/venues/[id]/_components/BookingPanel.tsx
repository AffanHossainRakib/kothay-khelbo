import { Skeleton } from "@/components/ui/skeleton";
import { getMe } from "@/lib/auth/session";
import type { VenueField } from "@/types/venue";
import { SlotPicker } from "./SlotPicker";

// The venue info above is cached for everyone; this part reads the visitor's
// cookie (who is logged in, and as what role), so it renders per request
// inside <Suspense>.
export async function BookingPanel({
  venueId,
  fields,
}: {
  venueId: string;
  fields: VenueField[];
}) {
  const me = await getMe();
  return (
    <SlotPicker venueId={venueId} fields={fields} role={me?.role ?? null} />
  );
}

export function BookingPanelSkeleton() {
  return (
    <div className="flex flex-col gap-5 rounded-xl border p-5 shadow-float sm:p-6">
      <Skeleton className="h-7 w-36" />
      <Skeleton className="h-14 w-full rounded-xl" />
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 9 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
