import { CircleXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HoldTimer } from "@/components/booking/HoldTimer";
import { PayButton } from "@/components/booking/PayButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { authFetch } from "@/lib/auth/session";
import { ApiRequestError } from "@/lib/errors";
import type { Payment } from "@/types/payment";
import { PaymentPanel } from "../_components/PaymentPanel";

export const metadata: Metadata = {
  title: "Payment not completed",
  robots: { index: false },
};

// One page for a cancelled and a failed payment (?reason=cancelled|failed).
export default function PaymentCancelPage({
  searchParams,
}: PageProps<"/payment/cancel">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-10 sm:px-6">
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <Cancelled searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Cancelled({
  searchParams,
}: Pick<PageProps<"/payment/cancel">, "searchParams">) {
  const { tranId, reason } = await searchParams;

  let payment: Payment | null = null;
  if (typeof tranId === "string" && tranId) {
    try {
      payment = await authFetch<Payment>(
        `/payments/${encodeURIComponent(tranId)}`,
      );
    } catch (err) {
      if (!(err instanceof ApiRequestError && [400, 404].includes(err.status)))
        throw err;
    }
  }
  const booking = payment?.booking;
  const held = booking?.status === "PENDING_PAYMENT";
  const why =
    reason === "cancelled"
      ? "You cancelled the payment, so nothing was charged."
      : "The payment didn't go through, so nothing was charged.";
  const next = held
    ? "Your hours are still held, so you can try again."
    : booking
      ? "The hold on your hours has ended."
      : "";

  return (
    <PaymentPanel
      tone="bad"
      icon={<CircleXIcon className="size-6 text-destructive" />}
      title="Payment not completed"
      text={`${why} ${next}`.trim()}
    >
      {held && booking && (
        <div className="text-left sm:col-span-2">
          <HoldTimer expiresAt={booking.expiresAt} />
        </div>
      )}
      {held && booking ? (
        <PayButton bookingId={booking.id} label="Try again" />
      ) : (
        <Button asChild>
          <Link
            href={booking ? `/venues/${booking.field.venue.id}` : "/venues"}
          >
            Pick new hours
          </Link>
        </Button>
      )}
      <Button asChild variant="outline">
        <Link href="/dashboard">My bookings</Link>
      </Button>
    </PaymentPanel>
  );
}
