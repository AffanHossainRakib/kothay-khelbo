"use client";

import { useMutation } from "@tanstack/react-query";
import { StarIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { PayButton } from "@/components/booking/PayButton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { isRefundable } from "@/lib/booking-rules";
import { clientFetch } from "@/lib/client-api";
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { Booking } from "@/types/booking";
import { CancelDialog } from "./CancelDialog";
import { ReviewDialog } from "./ReviewDialog";

type Local = Pick<Booking, "status" | "refund" | "review">;

// One booking in My bookings. Cancelling is optimistic: the card shows
// "Cancelled" at once and goes back to how it was if the API refuses.
export function BookingCard({
  booking: b,
  eager = false,
}: {
  booking: Booking;
  eager?: boolean;
}) {
  const router = useRouter();
  const [local, setLocal] = useState<Local>({
    status: b.status,
    refund: b.refund,
    review: b.review,
  });
  const venue = b.field.venue;

  const cancel = useMutation({
    mutationFn: (reason: string) =>
      clientFetch(`/bookings/${b.id}/cancel`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(reason ? { reason } : {}),
      }),
    onMutate: () => {
      const previous = local;
      const refund = isRefundable(b.date, b.startHour);
      setLocal({
        ...local,
        status: "CANCELLED",
        refund: refund ? { status: "PENDING", amount: b.amount } : null,
      });
      return { previous, refund };
    },
    onError: (err, _reason, context) => {
      if (context) setLocal(context.previous);
      toast.error("Booking not cancelled", { description: err.message });
    },
    onSuccess: (_r, _reason, context) => {
      toast.success("Booking cancelled", {
        description: context?.refund
          ? "Refund request sent. You'll get an email when it's decided."
          : "It was less than 24 hours before the start, so there's no refund.",
      });
      router.refresh();
    },
  });

  return (
    <li className="flex flex-col gap-3">
      <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-muted">
        {venue.photos[0] && (
          <Image
            src={venue.photos[0].url}
            alt=""
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="mb-1 flex flex-wrap gap-1.5">
          <StatusBadge status={local.status} />
          {local.refund && (
            <StatusBadge status={`REFUND_${local.refund.status}`} />
          )}
        </div>
        <span className="text-[15px] font-bold">{venue.name}</span>
        <span className="text-sm text-muted-foreground">
          {b.field.name} · {b.field.sport.name} · {venue.area.name}
        </span>
        <span className="mt-1 text-sm tabular-nums">
          {formatDate(dateAtNoon(b.date))} ·{" "}
          {formatHourRange(b.startHour, b.hours)} ·{" "}
          <span className="font-bold">{formatMoney(b.amount)}</span>
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {local.status === "PENDING_PAYMENT" && (
          <>
            <PayButton bookingId={b.id} label="Pay now" />
            <Button asChild variant="outline">
              <Link href={`/checkout/${b.id}`}>Details</Link>
            </Button>
          </>
        )}
        {local.status === "CONFIRMED" && (
          <CancelDialog booking={b} onConfirm={(r) => cancel.mutate(r)} />
        )}
        {local.status === "COMPLETED" &&
          (local.review ? (
            <span className="inline-flex h-9 items-center gap-1 px-2 text-sm text-muted-foreground">
              <StarIcon aria-hidden className="size-4 fill-current" />
              Reviewed ({local.review.rating}/5)
            </span>
          ) : (
            <ReviewDialog
              booking={b}
              onReviewed={(review) => setLocal({ ...local, review })}
            />
          ))}
        {local.status !== "PENDING_PAYMENT" && (
          <Button asChild variant="outline">
            <Link href={`/venues/${venue.id}`}>Venue</Link>
          </Button>
        )}
      </div>
    </li>
  );
}
