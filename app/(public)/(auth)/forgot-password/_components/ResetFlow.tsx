"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  type ForgotPasswordInput,
  forgotPasswordSchema,
} from "@/lib/schemas/auth";
import { AuthCard } from "../../_components/AuthCard";
import { requestReset } from "../_actions/reset";
import { NewPasswordStep } from "./NewPasswordStep";

const STEPS = ["Email", "New password"];

export function ResetFlow() {
  const [email, setEmail] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });

  const send = (values: ForgotPasswordInput) =>
    startTransition(async () => {
      const result = await requestReset(values.email);
      if (result.ok) {
        setEmail(values.email);
        return;
      }
      toast.error("Couldn't send the code", { description: result.message });
    });

  if (email) {
    return (
      <AuthCard
        title="Choose a new password"
        description={
          <>
            If{" "}
            <span className="font-medium break-all text-foreground">
              {email}
            </span>{" "}
            has an account, we sent it a 6-digit code. It expires in 10 minutes.
          </>
        }
        steps={{ labels: STEPS, current: 1 }}
      >
        <NewPasswordStep
          email={email}
          onBack={() => setEmail(null)}
          onResend={() => requestReset(email)}
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email you log in with. We'll send you a code."
      steps={{ labels: STEPS, current: 0 }}
      footer={
        <p>
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-semibold text-foreground underline hover:text-muted-foreground"
          >
            Log in
          </Link>
        </p>
      }
    >
      <form onSubmit={form.handleSubmit(send)} noValidate>
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="reset-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="reset-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" size="lg" disabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {pending ? "Sending…" : "Send code"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
