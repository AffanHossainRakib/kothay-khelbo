"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { clientFetch } from "@/lib/client-api";
import { revalidateVenue } from "@/lib/venue-actions";

type Request = {
  path: string;
  method: "POST" | "PATCH" | "DELETE";
  body?: unknown;
};

// Every change on the manage page: call the API through the /api proxy, then
// clear the cached public venue page and re-render this page with fresh data.
export function useVenueMutation(
  venueId: string,
  success: string,
  failure: string,
) {
  const router = useRouter();
  return useMutation({
    mutationFn: ({ path, method, body }: Request) =>
      clientFetch(path, {
        method,
        ...(body !== undefined && {
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        }),
      }),
    onSuccess: async () => {
      toast.success(success);
      await revalidateVenue(venueId);
      router.refresh();
    },
    onError: (err) => toast.error(failure, { description: err.message }),
  });
}
