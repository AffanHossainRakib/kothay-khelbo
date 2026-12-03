"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type FieldsStepInput, fieldsStepSchema } from "@/lib/schemas/venue";
import type { Sport } from "@/types/venue";
import { FormActions } from "./FormActions";
import { PriceInput } from "./PriceInput";

const blankField = (n: number, sportId = "") => ({
  name: `Field ${String.fromCharCode(64 + n)}`,
  sportId,
  basePrice: Number.NaN,
  peakPrice: Number.NaN,
});

// Step 3: one row per field (pitch or court) with its sport and prices.
export function FieldsStep({
  sports,
  defaultFields,
  onSubmit,
  onBack,
}: {
  sports: Sport[];
  defaultFields?: FieldsStepInput["fields"];
  onSubmit: (values: FieldsStepInput) => void;
  onBack: () => void;
}) {
  const form = useForm<FieldsStepInput>({
    resolver: zodResolver(fieldsStepSchema),
    defaultValues: { fields: defaultFields ?? [blankField(1)] },
    mode: "onTouched",
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "fields",
  });
  const listError =
    form.formState.errors.fields?.root ?? form.formState.errors.fields;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      <p className="text-sm text-muted-foreground">
        The peak price applies from 6 PM to closing and all day on Friday and
        Saturday. It must be at least the regular price.
      </p>
      <ol className="flex flex-col gap-3">
        {fields.map((row, i) => (
          <li
            key={row.id}
            className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1fr_8rem_8rem_auto] sm:items-start"
          >
            <Controller
              name={`fields.${i}.name`}
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`field-${i}-name`}>Name</FieldLabel>
                  <Input
                    {...field}
                    id={`field-${i}-name`}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name={`fields.${i}.sportId`}
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`field-${i}-sport`}>Sport</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id={`field-${i}-sport`}
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                      onBlur={field.onBlur}
                    >
                      <SelectValue placeholder="Choose" />
                    </SelectTrigger>
                    <SelectContent>
                      {sports.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {(["basePrice", "peakPrice"] as const).map((key) => (
              <Controller
                key={key}
                name={`fields.${i}.${key}`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`field-${i}-${key}`}>
                      {key === "basePrice" ? "Regular /hr" : "Peak /hr"}
                    </FieldLabel>
                    <PriceInput
                      id={`field-${i}-${key}`}
                      value={field.value}
                      onChange={(v) => {
                        field.onChange(v);
                        // Re-check the pair as soon as either price changes.
                        if (
                          form.formState.touchedFields.fields?.[i]?.peakPrice
                        ) {
                          void form.trigger(`fields.${i}.peakPrice`);
                        }
                      }}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            ))}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="justify-self-end sm:mt-6"
              aria-label={`Remove ${form.getValues(`fields.${i}.name`) || "this field"}`}
              disabled={fields.length === 1}
              onClick={() => remove(i)}
            >
              <Trash2Icon />
            </Button>
          </li>
        ))}
      </ol>
      {listError?.message && (
        <p role="alert" className="text-sm text-destructive">
          {listError.message}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={fields.length >= 10}
        onClick={() =>
          append(
            blankField(fields.length + 1, form.getValues("fields.0.sportId")),
          )
        }
      >
        <PlusIcon data-icon="inline-start" />
        Add another field
      </Button>
      <FormActions submitLabel="Next: Photos" onBack={onBack} />
    </form>
  );
}
