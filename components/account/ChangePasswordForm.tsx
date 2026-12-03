"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { changePassword } from "@/lib/auth/actions";
import {
  type ChangePasswordInput,
  changePasswordSchema,
} from "@/lib/schemas/auth";

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

// "forced": the temporary-password page; on success go to the user's area.
// "profile": the profile card; on success stay and clear the form.
export function ChangePasswordForm({
  variant,
  disabled = false,
}: {
  variant: "forced" | "profile";
  disabled?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });
  const forced = variant === "forced";

  const fields = [
    {
      name: "currentPassword",
      label: forced
        ? "Temporary password (from the email)"
        : "Current password",
      autoComplete: "current-password",
    },
    {
      name: "newPassword",
      label: "New password",
      autoComplete: "new-password",
      hint: "At least 8 characters, with a letter and a digit.",
    },
    {
      name: "confirmPassword",
      label: "Confirm new password",
      autoComplete: "new-password",
    },
  ] as const;

  const onSubmit = (values: ChangePasswordInput) =>
    startTransition(async () => {
      const result = await changePassword(values);
      if (result.ok) {
        toast.success("Password changed");
        if (forced) router.replace(result.data.home);
        else form.reset(EMPTY);
        return;
      }
      for (const e of result.fieldErrors) {
        form.setError(e.path as keyof ChangePasswordInput, {
          message: e.message,
        });
      }
      toast.error("Password not changed", { description: result.message });
    });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        {fields.map((f) => (
          <Controller
            key={f.name}
            name={f.name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
                <FieldLabel htmlFor={`${variant}-${f.name}`}>
                  {f.label}
                </FieldLabel>
                <PasswordInput
                  {...field}
                  id={`${variant}-${f.name}`}
                  autoComplete={f.autoComplete}
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                />
                {"hint" in f && <FieldDescription>{f.hint}</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        <Button
          type="submit"
          size={forced ? "lg" : "default"}
          variant={forced ? "default" : "outline"}
          disabled={pending || disabled}
          className={forced ? undefined : "self-start"}
        >
          {pending && <Spinner data-icon="inline-start" />}
          {pending
            ? "Saving…"
            : forced
              ? "Save and continue"
              : "Update password"}
        </Button>
      </FieldGroup>
    </form>
  );
}
