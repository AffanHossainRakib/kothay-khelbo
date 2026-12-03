"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormActions } from "@/components/venue-form/FormActions";
import { PhotoPicker } from "@/components/venue-form/PhotoPicker";
import {
  type OwnerDetailsInput,
  ownerDetailsSchema,
} from "@/lib/schemas/owner-application";

// Step 2: who is applying, and a photo of the trade licence.
export function OwnerStep({
  defaultValues,
  licence,
  onSubmit,
  onBack,
}: {
  defaultValues?: OwnerDetailsInput;
  licence: File[];
  onSubmit: (owner: OwnerDetailsInput, licence: File[]) => void;
  onBack: () => void;
}) {
  const [file, setFile] = useState(licence);
  const [fileError, setFileError] = useState<string | null>(null);
  const form = useForm<OwnerDetailsInput>({
    resolver: zodResolver(ownerDetailsSchema),
    defaultValues: defaultValues ?? {
      name: "",
      phone: "",
      tradeLicenseNumber: "",
    },
    mode: "onTouched",
  });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((owner) => {
        if (file.length === 0) {
          setFileError("Add a photo of your trade licence");
          return;
        }
        onSubmit(owner, file);
      })}
    >
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="owner-name">Your full name</FieldLabel>
              <Input
                {...field}
                id="owner-name"
                autoComplete="name"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="owner-phone">Mobile number</FieldLabel>
              <Input
                {...field}
                id="owner-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="01712345678"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="tradeLicenseNumber"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="owner-licence">
                Trade licence number
              </FieldLabel>
              <Input
                {...field}
                id="owner-licence"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <FieldSet data-invalid={Boolean(fileError)}>
          <FieldLegend variant="label">Trade licence photo</FieldLegend>
          <PhotoPicker
            files={file}
            onChange={(f) => {
              setFile(f);
              setFileError(null);
            }}
            progress={null}
            max={1}
            label="licence photo"
            hint="A clear photo or scan of the licence. JPG, PNG or WebP, up to 1 MB. Only admins see it."
          />
          {fileError && (
            <p role="alert" className="text-sm text-destructive">
              {fileError}
            </p>
          )}
        </FieldSet>
        <FormActions submitLabel="Next: Venue" onBack={onBack} />
      </FieldGroup>
    </form>
  );
}
