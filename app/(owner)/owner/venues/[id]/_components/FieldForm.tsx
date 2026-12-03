"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PriceInput } from "@/components/venue-form/PriceInput";
import { type FieldInput, fieldSchema } from "@/lib/schemas/venue";
import type { Sport } from "@/types/venue";

// One field's name, sport and prices. Used for each existing field (Save) and
// for "Add field". `actions` renders the buttons for that row.
export function FieldForm({
  id,
  sports,
  defaultValues,
  onSubmit,
  actions,
}: {
  id: string;
  sports: Sport[];
  defaultValues: FieldInput;
  onSubmit: (values: FieldInput, reset: (v?: FieldInput) => void) => void;
  actions: () => React.ReactNode;
}) {
  const form = useForm<FieldInput>({
    resolver: zodResolver(fieldSchema),
    defaultValues,
    mode: "onTouched",
  });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((v) => onSubmit(v, form.reset))}
      className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1fr_8rem_8rem] lg:grid-cols-[1fr_1fr_8rem_8rem_auto] lg:items-start"
    >
      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
            <Input
              {...field}
              id={`${id}-name`}
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        name="sportId"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${id}-sport`}>Sport</FieldLabel>
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger
                id={`${id}-sport`}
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
          name={key}
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-${key}`}>
                {key === "basePrice" ? "Regular /hr" : "Peak /hr"}
              </FieldLabel>
              <PriceInput
                id={`${id}-${key}`}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      ))}
      <div className="flex gap-2 sm:col-span-full lg:col-span-1 lg:mt-6">
        {actions()}
      </div>
    </form>
  );
}
