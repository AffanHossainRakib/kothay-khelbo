import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HoldTimer } from "@/components/booking/HoldTimer";
import { PayButton } from "@/components/booking/PayButton";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetch } from "@/lib/auth/session";
import { dateAtNoon } from "@/lib/dhaka-date";
import { ApiRequestError } from "@/lib/errors";
import {
  formatDate,
  formatHour,
  formatHourRange,
  formatMoney,
} from "@/lib/format";
import type { Booking } from "@/types/booking";
import { ReleaseButton } from "./_components/ReleaseButton";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage({
  params,
}: PageProps<"/checkout/[bookingId]">) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-[-0.02em]">Checkout</h1>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Checkout params={params} />
      </Suspense>
    </div>
  );
}

async function Checkout({
  params,
}: Pick<PageProps<"/checkout/[bookingId]">, "params">) {
  const { bookingId } = await params;
  let booking: Booking;
  try {
    booking = await authFetch<Booking>(
      `/bookings/${encodeURIComponent(bookingId)}`,
    );
  } catch (err) {
    if (err instanceof ApiRequestError && [400, 404].includes(err.status)) {
      notFound();
    }
    throw err;
  }
  const { field } = booking;
  const held = booking.status === "PENDING_PAYMENT";

  return (
    <div className="flex flex-col gap-5">
      <section className="flex gap-4 rounded-xl border p-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted">
          {field.venue.photos[0] && (
            <Image
              src={field.venue.photos[0].url}
              alt=""
              fill
              sizes="80px"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-semibold">{field.venue.name}</h2>
            <StatusBadge status={booking.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {field.name} · {field.sport.name} · {field.venue.area.name}
          </p>
          <p className="text-sm tabular-nums">
            {formatDate(dateAtNoon(booking.date), "long")} ·{" "}
            {formatHourRange(booking.startHour, booking.hours)}
          </p>
        </div>
      </section>

      <section
        aria-labelledby="price-title"
        className="flex flex-col gap-2 rounded-xl border p-4"
      >
        <h2 id="price-title" className="font-semibold">
          Price
        </h2>
        <ul className="flex flex-col gap-1 text-sm">
          {booking.priceBreakdown.map((line) => (
            <li
              key={line.hour}
              className="flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2 tabular-nums">
                {formatHourRange(line.hour, 1)}
                {line.isPeak && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-peak"
                    />
                    Peak
                  </span>
                )}
              </span>
              <span className="tabular-nums">{formatMoney(line.price)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t pt-2 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatMoney(booking.amount)}</span>
        </div>
      </section>

      {held ? (
        <section
          aria-labelledby="pay-title"
          className="flex flex-col gap-3 rounded-xl border p-4"
        >
          <h2 id="pay-title" className="font-semibold">
            Pay
          </h2>
          <HoldTimer expiresAt={booking.expiresAt} />
          <p className="text-sm text-muted-foreground">
            You'll go to SSLCommerz to pay with bKash, Nagad, Rocket or a card.
            The booking is confirmed once the payment is verified.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <PayButton
              bookingId={booking.id}
              label={`Pay ${formatMoney(booking.amount)}`}
              className="sm:flex-1"
            />
            <ReleaseButton id={booking.id} venueId={field.venue.id} />
          </div>
          <p className="text-xs text-muted-foreground">
            Cancel 24 hours or more before {formatHour(booking.startHour)} on{" "}
            {formatDate(dateAtNoon(booking.date))} for a refund request. Later
            cancellations aren't refunded.
          </p>
        </section>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-xl border p-4 text-sm">
          <p>
            {booking.status === "EXPIRED"
              ? "The 10-minute hold ran out before payment, so the hours were released."
              : booking.status === "CANCELLED"
                ? "This booking was cancelled and its hours released."
                : "This booking is paid."}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={`/venues/${field.venue.id}`}>Pick new hours</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">My bookings</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
