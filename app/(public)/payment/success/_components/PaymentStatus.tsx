"use client";

import { useQuery } from "@tanstack/react-query";
import { CircleCheckIcon, ClockIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import { dateAtNoon } from "@/lib/dhaka-date";
import { formatDate, formatHourRange, formatMoney } from "@/lib/format";
import type { Payment } from "@/types/payment";
import { PaymentPanel } from "../../_components/PaymentPanel";

const POLL_MS = 2000;
const GIVE_UP_MS = 60_000;

// PAID and REFUNDED are final: nothing left to wait for.
const isSettled = (status?: string) =>
  status === "PAID" || status === "REFUNDED";

// The link can be opened again later, when the booking has moved on.
function outcome(p: Payment) {
  if (p.status === "REFUNDED") {
    return {
      good: false,
      title: "Payment refunded",
      text: "This booking was cancelled and the payment was refunded.",
    };
  }
  switch (p.booking.status) {
    case "CONFIRMED":
      return {
        good: true,
        title: "Booking confirmed",
        text: "We've emailed you the details. Show the email or this booking at the venue.",
      };
    case "COMPLETED":
    case "NO_SHOW":
      return {
        good: true,
        title: "Payment received",
        text: "This booking is in the past. You can find it in My bookings.",
      };
    case "CANCELLED":
      return {
        good: false,
        title: "Booking cancelled",
        text: "You cancelled this booking or gave the hours back. My bookings shows whether a refund is on its way.",
      };
    default:
      return {
        good: false,
        title: "Paid, but the hours were taken",
        text: "Your payment arrived after the 10-minute hold ended and another player booked those hours. You'll get a full refund.",
      };
  }
}

// The IPN can reach the API after the browser does, so while the payment isn't
// settled yet this asks again every 2 seconds, for up to a minute.
export function PaymentStatus({ tranId }: { tranId: string }) {
  const [deadline, setDeadline] = useState(() => Date.now() + GIVE_UP_MS);
  const query = useQuery({
    queryKey: ["payment", tranId],
    queryFn: () => clientFetch<Payment>(`/payments/${tranId}`),
    enabled: tranId !== "",
    retry: false,
    refetchInterval: (q) =>
      isSettled(q.state.data?.data.status) || Date.now() > deadline
        ? false
        : POLL_MS,
  });

  if (!tranId) return <Problem text="This link has no transaction id." />;
  if (query.isPending) return <Skeleton className="h-96 w-full" />;
  if (query.isError) return <Problem text={query.error.message} />;

  const p = query.data.data;
  const b = p.booking;
  const waiting = !isSettled(p.status);
  const timedOut = waiting && query.dataUpdatedAt > deadline;

  if (waiting && !timedOut) {
    return (
      <PaymentPanel
        icon={<Spinner className="size-6" />}
        title="Confirming your payment"
        text="We're waiting for SSLCommerz to confirm it. This usually takes a few seconds, so keep this page open."
      />
    );
  }
  if (timedOut) {
    return (
      <PaymentPanel
        icon={<ClockIcon className="size-6" />}
        title="No confirmation yet"
        text="SSLCommerz hasn't confirmed this payment. If money left your account, it confirms on its own and we email you. Otherwise nothing was charged."
      >
        <Button
          onClick={() => {
            setDeadline(Date.now() + GIVE_UP_MS);
            query.refetch();
          }}
        >
          Check again
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">My bookings</Link>
        </Button>
      </PaymentPanel>
    );
  }

  const { good, title, text } = outcome(p);
  return (
    <PaymentPanel
      icon={
        good ? (
          <CircleCheckIcon className="size-6 text-foreground" />
        ) : (
          <TriangleAlertIcon className="size-6 text-destructive" />
        )
      }
      title={title}
      text={text}
    >
      <dl className="flex w-full flex-col gap-2 rounded-lg bg-muted p-4 text-sm sm:col-span-2">
        <Row label="Venue">
          {b.field.venue.name} · {b.field.name}
        </Row>
        <Row label="When">
          {formatDate(dateAtNoon(b.date))} ·{" "}
          {formatHourRange(b.startHour, b.hours)}
        </Row>
        <Row label="Paid">{formatMoney(p.amount)}</Row>
        <Row label="Transaction">
          <span className="font-mono">{p.tranId}</span>
        </Row>
      </dl>
      <Button asChild>
        <Link href="/dashboard">My bookings</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/venues">Find another venue</Link>
      </Button>
    </PaymentPanel>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-3 text-left">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function Problem({ text }: { text: string }) {
  return (
    <PaymentPanel
      icon={<TriangleAlertIcon className="size-6 text-destructive" />}
      title="Can't show this payment"
      text={text}
    >
      <Button asChild className="sm:col-span-2">
        <Link href="/dashboard/payments">My payments</Link>
      </Button>
    </PaymentPanel>
  );
}
