"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useCountdown } from "@/hooks/useCountdown";
import {
  type OtpFormInput,
  otpFormSchema,
  type RegisterInput,
} from "@/lib/schemas/auth";
import { verifyEmail } from "../../_actions/auth";
import { OtpField } from "../../_components/OtpField";
import { startRegister } from "../_actions/register";

// The API allows one code per minute per email.
const RESEND_AFTER = 60;

export function VerifyStep({
  details,
  onBack,
}: {
  details: RegisterInput;
  onBack: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [resending, startResend] = useTransition();
  const countdown = useCountdown(RESEND_AFTER);
  const form = useForm<OtpFormInput>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { otp: "" },
  });

  // Success redirects to the player dashboard.
  const onSubmit = ({ otp }: OtpFormInput) =>
    startTransition(async () => {
      const result = await verifyEmail(details.email, otp);
      if (result && !result.ok) {
        form.setError("otp", { message: result.message });
        form.setValue("otp", "");
      }
    });

  const resend = () =>
    startResend(async () => {
      const result = await startRegister(details);
      if (result.ok) {
        countdown.restart();
        form.reset({ otp: "" });
        toast.success("New code sent", {
          description: "The old code no longer works.",
        });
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
              <FieldLabel htmlFor="register-otp">6-digit code</FieldLabel>
              <OtpField
                id="register-otp"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={fieldState.invalid}
                disabled={pending}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? "Verifying…" : "Verify and create account"}
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <Button
            type="button"
            variant="link"
            className="h-auto px-0"
            onClick={onBack}
          >
            Change details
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
