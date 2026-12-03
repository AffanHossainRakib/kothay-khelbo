"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { DateStrip } from "@/components/shared/DateStrip";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import { dateAtNoon, nextDays } from "@/lib/dhaka-date";
import { ApiRequestError } from "@/lib/errors";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import { inRange } from "@/lib/slot-selection";
import { cn } from "@/lib/utils";
import { useSlotSelection } from "@/stores/slot-selection";
import type { Booking, FieldSlots } from "@/types/booking";
import type { Role } from "@/types/user";
import type { VenueField } from "@/types/venue";
import { HourGrid } from "./HourGrid";

// Live slot picker (never cached): date strip → field → hours → Continue.
// Slots come through the /api proxy with TanStack Query and refresh when the
// tab regains focus, so a taken hour disappears without a reload.
export function SlotPicker({
  venueId,
  fields,
  role,
}: {
  venueId: string;
  fields: VenueField[];
  role: Role | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const days = nextDays(7);
  const sel = useSlotSelection();
  const fieldId = sel.venueId === venueId ? sel.fieldId : undefined;
  const date = sel.venueId === venueId ? sel.date : undefined;
  const field = fields.find((f) => f.id === fieldId);

  useEffect(() => {
    if (fields[0]) sel.init(venueId, fields[0].id, nextDays(1)[0] as string);
  }, [venueId, fields, sel.init]);

  const slots = useQuery({
    queryKey: ["slots", fieldId, date],
    queryFn: () =>
      clientFetch<FieldSlots>(`/fields/${fieldId}/slots?date=${date}`).then(
        (r) => r.data,
      ),
    enabled: Boolean(fieldId && date),
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });

  const picked = slots.data?.slots.filter((s) => inRange(sel.range, s.hour));
  const total = picked?.reduce((sum, s) => sum + s.price, 0) ?? 0;

  const book = useMutation({
    mutationFn: () =>
      clientFetch<Booking>("/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fieldId,
          date,
          startHour: sel.range?.start,
          hours: sel.range?.hours,
        }),
      }),
    onSuccess: ({ data }) => {
      sel.clear();
      router.push(`/checkout/${data.id}`);
    },
    onError: (err) => {
      toast.error("Hours not held", { description: err.message });
      if (err instanceof ApiRequestError && err.status === 409) {
        sel.clear();
        queryClient.invalidateQueries({ queryKey: ["slots", fieldId, date] });
      }
    },
  });

  const onContinue = () => {
    if (!role) {
      router.push(`/login?next=${encodeURIComponent(`/venues/${venueId}`)}`);
      return;
    }
    book.mutate();
  };

  const summary = sel.range && field && date && (
    <p className="text-sm">
      {field.name} · {formatDate(dateAtNoon(date))} ·{" "}
      {formatHourRange(sel.range.start, sel.range.hours)}
    </p>
  );
  const continueButton = (className?: string) => (
    <Button
      size="lg"
      className={className}
      disabled={
        // Visitors can always go to log in; players need hours picked first.
        (role !== null && !sel.range) ||
        book.isPending ||
        (role !== null && role !== "PLAYER")
      }
      onClick={onContinue}
    >
      {book.isPending && <Spinner data-icon="inline-start" />}
      {role ? "Continue to payment" : "Log in to book"}
    </Button>
  );

  return (
    <section
      aria-labelledby="book-title"
      className="flex flex-col gap-5 rounded-xl border p-5 shadow-float sm:p-6"
    >
      <h2 id="book-title" className="text-[22px] font-bold">
        Book a slot
      </h2>

      <DateStrip days={days} value={date} onChange={sel.setDate} />

      {fields.length > 1 && (
        <fieldset className="flex flex-wrap gap-1.5">
          <legend className="sr-only">Field</legend>
          {fields.map((f) => (
            <Button
              key={f.id}
              size="sm"
              variant="outline"
              aria-pressed={f.id === fieldId}
              className={cn(
                "rounded-full",
                f.id === fieldId &&
                  "border-foreground bg-foreground text-background hover:bg-foreground hover:text-background",
              )}
              onClick={() => sel.setField(f.id)}
            >
              {f.name} · {f.sport.name}
            </Button>
          ))}
        </fieldset>
      )}

      {slots.isPending ? (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 9 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : slots.isError ? (
        <div className="flex flex-col items-start gap-2 text-sm">
          <p className="text-destructive">{slots.error.message}</p>
          <Button variant="outline" size="sm" onClick={() => slots.refetch()}>
            Try again
          </Button>
        </div>
      ) : slots.data.slots.every((s) => s.status !== "free") ? (
        <p className="text-sm text-muted-foreground">
          No free hours on this day. Try another date
          {fields.length > 1 ? " or field" : ""}.
        </p>
      ) : (
        <HourGrid slots={slots.data.slots} />
      )}

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span aria-hidden className="size-1.5 rounded-full bg-peak" />
          Peak price (from 6 PM, all day Fri and Sat)
        </span>
        <span>Pick up to 3 hours in a row</span>
      </p>

      <div className="flex flex-col gap-3 border-t pt-4">
        <div aria-live="polite">
          {sel.range ? (
            <div className="flex items-baseline justify-between gap-3">
              {summary}
              <span className="text-lg font-bold tabular-nums">
                {formatMoney(total)}
              </span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Pick a free hour to see the price.
            </p>
          )}
        </div>
        {continueButton("w-full")}
        {role && role !== "PLAYER" ? (
          <p className="text-xs text-muted-foreground">
            Only player accounts can book.{" "}
            <Link
              href="/login"
              className="font-semibold text-foreground underline"
            >
              Log in as a player
            </Link>{" "}
            to try it.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            The hours are held for 10 minutes while you pay. Full payment online
            only.
          </p>
        )}
      </div>

      {sel.range && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <div className="flex min-w-0 flex-col">
            <span className="text-base font-bold tabular-nums">
              {formatMoney(total)}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {field?.name} ·{" "}
              {formatHourRange(sel.range.start, sel.range.hours)}
            </span>
          </div>
          {continueButton()}
        </div>
      )}
    </section>
  );
}
