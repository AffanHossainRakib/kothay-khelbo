"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";

// Gives the hours back straight away instead of waiting for the hold to end.
export function ReleaseButton({
  id,
  venueId,
}: {
  id: string;
  venueId: string;
}) {
  const router = useRouter();
  const release = useMutation({
    mutationFn: () =>
      clientFetch(`/bookings/${id}/release`, { method: "PATCH" }),
    onSuccess: () => {
      toast.success("Hours released");
      router.push(`/venues/${venueId}`);
    },
    onError: (err) =>
      toast.error("Hours not released", { description: err.message }),
  });

  return (
    <Button
      variant="outline"
      disabled={release.isPending}
      onClick={() => release.mutate()}
    >
      {release.isPending && <Spinner data-icon="inline-start" />}
      Release hours
    </Button>
  );
}
