"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import { revalidateVenue } from "@/lib/venue-actions";

// Soft delete after a confirmation; the venue disappears from search at once.
export function DeleteVenueButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const remove = useMutation({
    mutationFn: () => clientFetch(`/venues/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      toast.success(`${name} deleted`);
      await revalidateVenue(id);
      router.push("/owner/venues");
      router.refresh();
    },
    onError: (err) =>
      toast.error("Venue not deleted", { description: err.message }),
  });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive">Delete venue</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Players won't be able to find or book it any more. Its past bookings
            and payments are kept.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={remove.isPending}>
            Keep it
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={remove.isPending}
            onClick={(e) => {
              e.preventDefault(); // keep the dialog open while deleting
              remove.mutate();
            }}
          >
            {remove.isPending && <Spinner data-icon="inline-start" />}
            Delete venue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
