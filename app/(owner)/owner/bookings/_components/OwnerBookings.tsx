"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CalendarDaysIcon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { ListSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { clientFetch } from "@/lib/client-api";
import type { ApiMeta } from "@/types/api";
import type { BookingStatus, OwnerBooking } from "@/types/booking";
import { BookingFilters } from "./BookingFilters";
import { BookingsTable } from "./BookingsTable";

type Page = { data: OwnerBooking[]; meta?: ApiMeta };

// Filters live in the URL; the list is TanStack Query data (through the /api
// proxy), so "Played" / "No-show" can update the row at once and roll back if
// the API refuses.
export function OwnerBookings({
  venues,
}: {
  venues: { id: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const qs = params.toString();
  const key = ["owner-bookings", qs];

  const list = useQuery({
    queryKey: key,
    queryFn: () =>
      clientFetch<OwnerBooking[]>(`/bookings/owner?limit=20&${qs}`),
    placeholderData: keepPreviousData,
  });

  const setParam = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (!("page" in patch)) next.delete("page");
    router.push(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const mark = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) =>
      clientFetch(`/bookings/${id}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    // Optimistic: show the new status right away, keep the old page to undo.
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Page>(key);
      queryClient.setQueryData<Page>(
        key,
        (old) =>
          old && {
            ...old,
            data: old.data.map((b) => (b.id === id ? { ...b, status } : b)),
          },
      );
      return { previous };
    },
    onError: (err, _v, context) => {
      queryClient.setQueryData(key, context?.previous);
      toast.error("Status not saved", { description: err.message });
    },
    onSuccess: (_r, { status }) =>
      toast.success(
        status === "COMPLETED" ? "Marked as played" : "Marked as a no-show",
      ),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] }),
  });

  const meta = list.data?.meta;
  const pages = meta ? Math.max(1, Math.ceil(meta.total / meta.limit)) : 1;

  return (
    <div className="flex flex-col gap-4">
      <BookingFilters venues={venues} params={params} onChange={setParam} />
      {list.isPending ? (
        <ListSkeleton rows={5} />
      ) : list.isError ? (
        <div className="flex flex-col items-start gap-2 text-sm">
          <p className="text-destructive">{list.error.message}</p>
          <Button variant="outline" onClick={() => list.refetch()}>
            Try again
          </Button>
        </div>
      ) : list.data.data.length === 0 ? (
        <EmptyState
          icon={CalendarDaysIcon}
          title="No bookings match"
          description="Try another date or venue, or clear the filters."
          action={
            qs && (
              <Button variant="outline" onClick={() => router.push(pathname)}>
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <BookingsTable
            bookings={list.data.data}
            busyId={mark.isPending ? mark.variables?.id : undefined}
            onMark={(id, status) => mark.mutate({ id, status })}
          />
          {pages > 1 && meta && (
            <div className="flex items-center justify-end gap-2 text-sm">
              <span className="text-muted-foreground tabular-nums">
                Page {meta.page} of {pages}
              </span>
              <Button
                variant="outline"
                disabled={meta.page <= 1}
                onClick={() => setParam({ page: String(meta.page - 1) })}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={meta.page >= pages}
                onClick={() => setParam({ page: String(meta.page + 1) })}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
