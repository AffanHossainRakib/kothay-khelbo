"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { isRefundable } from "@/lib/booking-rules";
import { dateAtNoon } from "@/lib/dhaka-date";
import {
  formatDate,
  formatHour,
  formatHourRange,
  formatMoney,
} from "@/lib/format";
import { type CancelInput, cancelSchema } from "@/lib/schemas/review";
import type { Booking } from "@/types/booking";

// States the refund outcome for this exact booking before the player confirms.
export function CancelDialog({
  booking: b,
  onConfirm,
}: {
  booking: Booking;
  onConfirm: (reason: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const form = useForm<CancelInput>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { reason: "" },
  });
  const refund = isRefundable(b.date, b.startHour);
  const day = formatDate(dateAtNoon(b.date));

  const submit = form.handleSubmit(({ reason }) => {
    setOpen(false);
    onConfirm(reason);
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Cancel</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              {b.field.venue.name} · {b.field.name} · {day} ·{" "}
              {formatHourRange(b.startHour, b.hours)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Alert variant={refund ? "default" : "destructive"}>
            <AlertDescription>
              {refund
                ? `It's more than 24 hours before ${formatHour(b.startHour)} on ${day}, so a refund request of ${formatMoney(b.amount)} goes to our team.`
                : `It's less than 24 hours before ${formatHour(b.startHour)} on ${day}, so this booking won't be refunded.`}
            </AlertDescription>
          </Alert>
          <Controller
            name="reason"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`cancel-reason-${b.id}`}>
                  Reason (optional)
                </FieldLabel>
                <Input
                  {...field}
                  id={`cancel-reason-${b.id}`}
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Keep booking</AlertDialogCancel>
            <Button type="submit" variant="destructive">
              Cancel booking
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
