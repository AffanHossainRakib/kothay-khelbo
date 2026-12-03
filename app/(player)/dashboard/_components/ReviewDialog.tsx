"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { clientFetch } from "@/lib/client-api";
import { type ReviewInput, reviewSchema } from "@/lib/schemas/review";
import { revalidateVenue } from "@/lib/venue-actions";
import type { Booking } from "@/types/booking";
import { StarInput } from "./StarInput";

export function ReviewDialog({
  booking: b,
  onReviewed,
}: {
  booking: Booking;
  onReviewed: (review: { id: string; rating: number }) => void;
}) {
  const [open, setOpen] = useState(false);
  const form = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: "" },
  });

  const save = useMutation({
    mutationFn: (values: ReviewInput) =>
      clientFetch<{ id: string; rating: number }>("/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bookingId: b.id, ...values }),
      }),
    onSuccess: async ({ data }) => {
      setOpen(false);
      onReviewed({ id: data.id, rating: data.rating });
      toast.success("Thanks for your review");
      // The venue page is cached; show the new review and rating there.
      await revalidateVenue(b.field.venue.id);
    },
    onError: (err) =>
      toast.error("Review not saved", { description: err.message }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Review</Button>
      </DialogTrigger>
      <DialogContent>
        <form
          onSubmit={form.handleSubmit((v) => save.mutate(v))}
          noValidate
          className="flex flex-col gap-4"
        >
          <DialogHeader>
            <DialogTitle>Review {b.field.venue.name}</DialogTitle>
            <DialogDescription>
              How was {b.field.name}? Other players see your review on the venue
              page.
            </DialogDescription>
          </DialogHeader>
          <Controller
            name="rating"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <StarInput
                  name={`rating-${b.id}`}
                  value={field.value}
                  onChange={field.onChange}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="comment"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`review-comment-${b.id}`}>
                  Comment (optional)
                </FieldLabel>
                <Textarea
                  {...field}
                  id={`review-comment-${b.id}`}
                  rows={4}
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <DialogFooter>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner data-icon="inline-start" />}
              Post review
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
