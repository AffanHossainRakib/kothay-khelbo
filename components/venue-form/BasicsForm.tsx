"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  type BasicsInput,
  basicsSchema,
  FACILITIES,
} from "@/lib/schemas/venue";
import { FormActions } from "./FormActions";

export const emptyBasics: BasicsInput = {
  name: "",
  description: "",
  facilities: [],
  rules: "",
};

// Name, description, facilities and house rules. Step 1 of the wizard and the
// first card of the manage page's Details tab.
export function BasicsForm({
  defaultValues,
  onSubmit,
  submitLabel,
  pending,
  onBack,
}: {
  defaultValues: BasicsInput;
  onSubmit: (values: BasicsInput) => void;
  submitLabel: string;
  pending?: boolean;
  onBack?: () => void;
}) {
  const form = useForm<BasicsInput>({
    resolver: zodResolver(basicsSchema),
    defaultValues,
    mode: "onTouched",
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="venue-name">Venue name</FieldLabel>
              <Input
                {...field}
                id="venue-name"
                autoComplete="off"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="venue-description">
                Description (optional)
              </FieldLabel>
              <Textarea
                {...field}
                id="venue-description"
                rows={3}
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                The surface, size, floodlights, anything a player should know.
              </FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="facilities"
          control={form.control}
          render={({ field }) => (
            <FieldSet>
              <FieldLegend variant="label">Facilities</FieldLegend>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
                {FACILITIES.map((f) => {
                  const id = `facility-${f.replace(/\s/g, "-")}`;
                  const checked = field.value.includes(f);
                  return (
                    <div key={f} className="flex min-h-9 items-center gap-2.5">
                      <Checkbox
                        id={id}
                        checked={checked}
                        onCheckedChange={() =>
                          field.onChange(
                            checked
                              ? field.value.filter((x) => x !== f)
                              : [...field.value, f],
                          )
                        }
                      />
                      <Label htmlFor={id} className="font-normal">
                        {f}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </FieldSet>
          )}
        />
        <Controller
          name="rules"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="venue-rules">
                House rules (optional)
              </FieldLabel>
              <Textarea
                {...field}
                id="venue-rules"
                rows={2}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <FormActions
          submitLabel={submitLabel}
          pending={pending}
          onBack={onBack}
        />
      </FieldGroup>
    </form>
  );
}
