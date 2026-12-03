"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { clientFetch } from "@/lib/client-api";
import { rejectSchema } from "@/lib/schemas/venue";
import { revalidateVenue } from "@/lib/venue-actions";

type Decision = { status: "APPROVED" | "REJECTED"; reason?: string };

// Approve, or reject with a reason the owner will see. Used for venues
// (PATCH /venues/:id/approval) and owner applications (PATCH /owner-applications/:id).
// The API writes the audit log.
export function ApprovalActions({
  id,
  path,
  subject,
  status,
  approveLabel = "Approve venue",
  canTakeDown = true,
}: {
  id: string;
  path: string;
  subject: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  approveLabel?: string;
  canTakeDown?: boolean;
}) {
  const router = useRouter();
  const form = useForm<{ reason: string }>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: "" },
    mode: "onTouched",
  });

  const decide = useMutation({
    mutationFn: (body: Decision) =>
      clientFetch<{ venueId?: string }>(path, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: async ({ data }, body) => {
      toast.success(
        body.status === "APPROVED"
          ? `${subject} approved`
          : `${subject} rejected; the owner gets your reason`,
      );
      // A venue changed (or was created by approving an application).
      await revalidateVenue(data?.venueId ?? id);
      router.refresh();
    },
    onError: (err) =>
      toast.error("Decision not saved", { description: err.message }),
  });
  const busy = decide.isPending;
  const approveButton = (
    <Button
      type="button"
      disabled={busy}
      onClick={() => decide.mutate({ status: "APPROVED" })}
    >
      {busy && decide.variables?.status === "APPROVED" && (
        <Spinner data-icon="inline-start" />
      )}
      {approveLabel}
    </Button>
  );

  if (status === "REJECTED" || (status === "APPROVED" && !canTakeDown)) {
    return status === "REJECTED" && canTakeDown ? (
      <div className="border-t pt-4">{approveButton}</div>
    ) : null;
  }

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(({ reason }) =>
        decide.mutate({ status: "REJECTED", reason }),
      )}
      className="flex flex-col gap-2 border-t pt-4"
    >
      <Controller
        name="reason"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`reason-${id}`}>
              Rejection reason (needed to reject)
            </FieldLabel>
            <Textarea
              {...field}
              id={`reason-${id}`}
              rows={2}
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <div className="flex flex-wrap gap-2">
        {status !== "APPROVED" && approveButton}
        <Button type="submit" variant="destructive" disabled={busy}>
          {busy && decide.variables?.status === "REJECTED" && (
            <Spinner data-icon="inline-start" />
          )}
          {status === "APPROVED" ? "Take down" : "Reject"}
        </Button>
      </div>
    </form>
  );
}
