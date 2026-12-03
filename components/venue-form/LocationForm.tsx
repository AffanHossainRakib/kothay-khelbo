"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatHour } from "@/lib/format";
import { type LocationInput, locationSchema } from "@/lib/schemas/venue";
import type { Area } from "@/types/venue";
import { FormActions } from "./FormActions";

export const emptyLocation: LocationInput = {
  areaId: "",
  address: "",
  mapUrl: "",
  openHour: 6,
  closeHour: 24,
};

const OPEN_HOURS = Array.from({ length: 24 }, (_, h) => h);

// Closing can be up to 24 hours after opening and as late as 6 AM next day (30).
const closeHours = (open: number) =>
  Array.from(
    { length: Math.min(open + 24, 30) - open },
    (_, i) => open + 1 + i,
  );

const hourLabel = (h: number) =>
  h >= 24 ? `${formatHour(h)} (next day)` : formatHour(h);

// Area, address, map link and opening hours. Step 2 of the wizard and the
// second card of the Details tab.
export function LocationForm({
  areas,
  defaultValues,
  onSubmit,
  submitLabel,
  pending,
  onBack,
}: {
  areas: Area[];
  defaultValues: LocationInput;
  onSubmit: (values: LocationInput) => void;
  submitLabel: string;
  pending?: boolean;
  onBack?: () => void;
}) {
  const form = useForm<LocationInput>({
    resolver: zodResolver(locationSchema),
    defaultValues,
    mode: "onTouched",
  });
  const openHour = form.watch("openHour");

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="areaId"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="venue-area">Area</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="venue-area"
                  className="w-full sm:w-64"
                  aria-invalid={fieldState.invalid}
                  onBlur={field.onBlur}
                >
                  <SelectValue placeholder="Choose an area" />
                </SelectTrigger>
                <SelectContent>
                  {areas.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="address"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="venue-address">Street address</FieldLabel>
              <Input
                {...field}
                id="venue-address"
                autoComplete="street-address"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="mapUrl"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="venue-map">
                Google Maps link (optional)
              </FieldLabel>
              <Input
                {...field}
                id="venue-map"
                type="url"
                inputMode="url"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                In Google Maps, tap Share on your venue and paste the link.
              </FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="openHour"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="venue-open">Opens at</FieldLabel>
                <Select
                  value={String(field.value)}
                  onValueChange={(v) => {
                    const open = Number(v);
                    field.onChange(open);
                    // Keep the closing time valid for the new opening time.
                    const close = form.getValues("closeHour");
                    if (close <= open || close - open > 24 || close > 30) {
                      form.setValue("closeHour", Math.min(open + 12, 30));
                    }
                  }}
                >
                  <SelectTrigger id="venue-open" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OPEN_HOURS.map((h) => (
                      <SelectItem key={h} value={String(h)}>
                        {formatHour(h)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />
          <Controller
            name="closeHour"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="venue-close">Closes at</FieldLabel>
                <Select
                  value={String(field.value)}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <SelectTrigger
                    id="venue-close"
                    className="w-full"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {closeHours(openHour).map((h) => (
                      <SelectItem key={h} value={String(h)}>
                        {hourLabel(h)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
        <FieldDescription>
          The same hours every day. Players book whole hours in between.
        </FieldDescription>
        <FormActions
          submitLabel={submitLabel}
          pending={pending}
          onBack={onBack}
        />
      </FieldGroup>
    </form>
  );
}
