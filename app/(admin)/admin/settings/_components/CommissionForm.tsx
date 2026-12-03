"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import { type CommissionInput, commissionSchema } from "@/lib/schemas/settings";

export function CommissionForm({ current }: { current: number }) {
  const router = useRouter();
  const form = useForm<CommissionInput>({
    resolver: zodResolver(commissionSchema),
    defaultValues: { commissionPercent: current },
  });

  const save = useMutation({
    mutationFn: (values: CommissionInput) =>
      clientFetch("/settings/commission", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      }),
    onSuccess: (_r, v) => {
      toast.success(`Commission set to ${v.commissionPercent}%`, {
        description: "It applies to payments made from now on.",
      });
      form.reset(v);
      router.refresh();
    },
    onError: (err) =>
      toast.error("Commission not saved", { description: err.message }),
  });

  return (
    <form
      onSubmit={form.handleSubmit((v) => save.mutate(v))}
      noValidate
      className="flex flex-col gap-4"
    >
      <Controller
        name="commissionPercent"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="commission">Commission per booking</FieldLabel>
            <InputGroup className="max-w-40">
              <InputGroupInput
                id="commission"
                type="number"
                inputMode="numeric"
                min={0}
                max={50}
                step={1}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={Number.isNaN(field.value) ? "" : field.value}
                onChange={(e) => field.onChange(e.target.valueAsNumber)}
                aria-invalid={fieldState.invalid}
              />
              <InputGroupAddon align="inline-end">%</InputGroupAddon>
            </InputGroup>
            <FieldDescription>
              Whole percent from 0 to 50. Past payments keep the rate they were
              paid at.
            </FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Button
        type="submit"
        className="self-start"
        disabled={save.isPending || !form.formState.isDirty}
      >
        {save.isPending && <Spinner data-icon="inline-start" />}
        Save commission
      </Button>
    </form>
  );
}
