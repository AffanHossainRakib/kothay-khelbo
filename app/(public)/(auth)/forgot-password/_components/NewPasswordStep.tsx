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
import { useCountdown } from "@/hooks/useCountdown";
import type { ActionResult } from "@/lib/action-result";
import {
  type ResetPasswordInput,
  resetPasswordSchema,
} from "@/lib/schemas/auth";
import { OtpField } from "../../_components/OtpField";
import { resetPassword } from "../_actions/reset";

const PASSWORDS = [
  {
    name: "newPassword",
    label: "New password",
    hint: "At least 8 characters, with a letter and a digit.",
  },
  { name: "confirmPassword", label: "Confirm new password" },
] as const;

type Props = {
  email: string;
  onBack: () => void;
  onResend: () => Promise<ActionResult>;
};

export function NewPasswordStep({ email, onBack, onResend }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [resending, startResend] = useTransition();
  const countdown = useCountdown(60);
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: "", newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const onSubmit = (values: ResetPasswordInput) =>
    startTransition(async () => {
      const result = await resetPassword(email, values);
      if (result.ok) {
        toast.success("Password changed", {
          description: "Log in with your new password.",
        });
        router.push("/login");
        return;
      }
      for (const e of result.fieldErrors) {
        form.setError(e.path as keyof ResetPasswordInput, {
          message: e.message,
        });
      }
      toast.error("Couldn't reset your password", {
        description: result.message,
      });
    });

  const resend = () =>
    startResend(async () => {
      const result = await onResend();
      if (result.ok) {
        countdown.restart();
        toast.success("If the account exists, a new code is on its way");
      } else {
        toast.error("Couldn't resend the code", {
          description: result.message,
        });
      }
    });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="otp"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="reset-otp">6-digit code</FieldLabel>
              <OtpField
                id="reset-otp"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {PASSWORDS.map((p) => (
          <Controller
            key={p.name}
            name={p.name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`reset-${p.name}`}>{p.label}</FieldLabel>
                <PasswordInput
                  {...field}
                  id={`reset-${p.name}`}
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                {"hint" in p && <FieldDescription>{p.hint}</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? "Saving…" : "Save new password"}
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <Button
            type="button"
            variant="link"
            className="h-auto px-0"
            onClick={onBack}
          >
            Use another email
          </Button>
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 tabular-nums"
            disabled={countdown.left > 0 || resending}
            onClick={resend}
          >
            {resending && <Spinner data-icon="inline-start" />}
            {countdown.left > 0
              ? `Resend code in ${countdown.label}`
              : "Resend code"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
