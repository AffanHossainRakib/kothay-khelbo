"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useCountdown } from "@/hooks/useCountdown";
import { clientFetch } from "@/lib/client-api";
import { ApiRequestError } from "@/lib/errors";
import {
  type ApplicantEmailInput,
  applicantEmailSchema,
  applicantOtpSchema,
} from "@/lib/schemas/owner-application";
import { OtpField } from "../../(auth)/_components/OtpField";

const post = <T,>(path: string, body: object) =>
  clientFetch<T>(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

// Step 1: prove the email is yours. The API answers with a 30-minute token
// that the final submit sends back.
export function EmailStep({
  defaultEmail,
  onVerified,
}: {
  defaultEmail?: string;
  onVerified: (email: string, token: string, minutes: number) => void;
}) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  // The API allows one code per minute per email.
  const countdown = useCountdown(60);
  const emailForm = useForm<ApplicantEmailInput>({
    resolver: zodResolver(applicantEmailSchema),
    defaultValues: { email: defaultEmail ?? "" },
    mode: "onTouched",
  });
  const otpForm = useForm<{ otp: string }>({
    resolver: zodResolver(applicantOtpSchema),
    defaultValues: { otp: "" },
  });

  const send = useMutation({
    mutationFn: (email: string) => post("/owner-applications/otp", { email }),
    onSuccess: (_r, email) => {
      setSentTo(email);
      countdown.restart();
      otpForm.reset({ otp: "" });
      toast.success("Code sent", { description: `Check ${email}.` });
    },
    onError: (err) => {
      if (err instanceof ApiRequestError && err.status === 409) {
        emailForm.setError("email", { message: err.message });
      } else toast.error("Code not sent", { description: err.message });
    },
  });

  const verify = useMutation({
    mutationFn: ({ otp }: { otp: string }) =>
      post<{ applicationToken: string; expiresInMinutes: number }>(
        "/owner-applications/verify",
        { email: sentTo, otp },
      ),
    onSuccess: ({ data }) =>
      sentTo &&
      onVerified(sentTo, data.applicationToken, data.expiresInMinutes),
    onError: (err) => {
      otpForm.setError("otp", { message: err.message });
      otpForm.setValue("otp", "");
    },
  });

  if (!sentTo) {
    return (
      <form
        noValidate
        onSubmit={emailForm.handleSubmit(({ email }) => send.mutate(email))}
      >
        <FieldGroup>
          <Controller
            name="email"
            control={emailForm.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="applicant-email">
                  Business email
                </FieldLabel>
                <Input
                  {...field}
                  id="applicant-email"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>
                  This becomes your owner login. It can't be an email that
                  already has a Kothay Khelbo account.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" className="self-end" disabled={send.isPending}>
            {send.isPending && <Spinner data-icon="inline-start" />}
            Send code
          </Button>
        </FieldGroup>
      </form>
    );
  }

  return (
    <form noValidate onSubmit={otpForm.handleSubmit((v) => verify.mutate(v))}>
      <FieldGroup>
        <Controller
          name="otp"
          control={otpForm.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="applicant-otp">
                6-digit code sent to {sentTo}
              </FieldLabel>
              <OtpField
                id="applicant-otp"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                invalid={fieldState.invalid}
                disabled={verify.isPending}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSentTo(null)}
            >
              Change email
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={countdown.left > 0 || send.isPending}
              onClick={() => send.mutate(sentTo)}
            >
              {countdown.left > 0
                ? `Resend in ${countdown.label}`
                : "Resend code"}
            </Button>
          </div>
          <Button type="submit" disabled={verify.isPending}>
            {verify.isPending && <Spinner data-icon="inline-start" />}
            Verify email
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
