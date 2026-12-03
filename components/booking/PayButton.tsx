"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import type { PaymentSession } from "@/types/payment";

// Starts the payment on the API, then sends the browser to the SSLCommerz page.
// The booking is confirmed later by the API after it validates the payment,
// never by this page.
export function PayButton({
  bookingId,
  label,
  className,
}: {
  bookingId: string;
  label: string;
  className?: string;
}) {
  const pay = useMutation({
    mutationFn: () =>
      clientFetch<PaymentSession>("/payments/initiate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bookingId }),
      }),
    onSuccess: ({ data }) => window.location.assign(data.gatewayUrl),
    onError: (err) =>
      toast.error("Payment didn't start", { description: err.message }),
  });
  // Stays disabled after success while the browser leaves for the gateway.
  const busy = pay.isPending || pay.isSuccess;

  return (
    <Button className={className} disabled={busy} onClick={() => pay.mutate()}>
      {busy && <Spinner data-icon="inline-start" />}
      {label}
    </Button>
  );
}
