"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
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
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { clientFetch } from "@/lib/client-api";
import { formatMoney } from "@/lib/format";
import {
  type RefundDecisionInput,
  refundDecisionSchema,
} from "@/lib/schemas/review";
import type { Refund } from "@/types/refund";

// Approve or reject one refund in a dialog. A rejection needs a note, which
// is emailed to the player.
export function RefundActions({ refund }: { refund: Refund }) {
  const router = useRouter();
  const [open, setOpen] = useState<"APPROVED" | "REJECTED" | null>(null);
  const form = useForm<RefundDecisionInput>({
    resolver: zodResolver(refundDecisionSchema),
    defaultValues: { status: "APPROVED", note: "" },
  });

  const decide = useMutation({
    mutationFn: (values: RefundDecisionInput) =>
      clientFetch(`/refunds/${refund.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      }),
    onSuccess: (_r, values) => {
      setOpen(null);
      toast.success(
        values.status === "APPROVED" ? "Refund approved" : "Refund rejected",
        { description: "The player was emailed." },
      );
      router.refresh();
    },
    onError: (err) =>
      toast.error("Refund not updated", { description: err.message }),
  });

  const start = (status: "APPROVED" | "REJECTED") => {
    form.reset({ status, note: "" });
    setOpen(status);
  };
  const approving = open === "APPROVED";
  const player = refund.booking.player.profile?.name ?? "the player";

  return (
    <>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => start("APPROVED")}>
          Approve
        </Button>
        <Button size="sm" variant="outline" onClick={() => start("REJECTED")}>
          Reject
        </Button>
      </div>
      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent>
          <form
            onSubmit={form.handleSubmit((v) => decide.mutate(v))}
            noValidate
            className="flex flex-col gap-4"
          >
            <DialogHeader>
              <DialogTitle>
                {approving ? "Approve" : "Reject"} the{" "}
                {formatMoney(refund.amount)} refund?
              </DialogTitle>
              <DialogDescription>
                {approving
                  ? `The payment is marked refunded and ${player} gets an email. Send the money back from the SSLCommerz panel.`
                  : `${player} gets an email with your note.`}
              </DialogDescription>
            </DialogHeader>
            <Controller
              name="note"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`refund-note-${refund.id}`}>
                    {approving ? "Note (optional)" : "Reason for the player"}
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={`refund-note-${refund.id}`}
                    rows={3}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <DialogFooter>
              <Button
                type="submit"
                variant={approving ? "default" : "destructive"}
                disabled={decide.isPending}
              >
                {decide.isPending && <Spinner data-icon="inline-start" />}
                {approving ? "Approve refund" : "Reject refund"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
