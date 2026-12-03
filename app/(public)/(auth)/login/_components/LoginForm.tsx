"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { InfoIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResult } from "@/lib/action-result";
import { type LoginInput, loginSchema } from "@/lib/schemas/auth";
import { googleLogin, login } from "../../_actions/auth";
import { GoogleButton } from "../../_components/GoogleButton";
import { DemoLogin } from "./DemoLogin";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const [pending, startTransition] = useTransition();
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });

  // A successful action redirects, so only failures come back here.
  const run = (action: () => Promise<ActionResult | undefined>) =>
    startTransition(async () => {
      const result = await action();
      if (result && !result.ok) {
        toast.error("Couldn't log you in", { description: result.message });
      }
    });

  return (
    <div className="flex flex-col gap-6">
      {params.get("expired") && (
        <Alert>
          <InfoIcon />
          <AlertDescription>
            Your session ended. Log in again to continue.
          </AlertDescription>
        </Alert>
      )}
      <form
        onSubmit={form.handleSubmit((v) => run(() => login(v, next)))}
        noValidate
      >
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <Input
                  {...field}
                  id="login-email"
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
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="login-password">Password</FieldLabel>
                  <Link
                    href="/forgot-password"
                    className="text-sm font-semibold text-foreground underline hover:text-muted-foreground"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput
                  {...field}
                  id="login-password"
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" size="lg" disabled={pending}>
            {pending && <Spinner data-icon="inline-start" />}
            {pending ? "Logging in…" : "Log in"}
          </Button>
          <FieldSeparator>or</FieldSeparator>
          <GoogleButton
            text="continue_with"
            onCredential={(token) => run(() => googleLogin(token, next))}
          />
          <p className="-mt-3 text-center text-xs text-muted-foreground">
            Google sign-in is for players. Owners and admins use their password.
          </p>
        </FieldGroup>
      </form>
      <DemoLogin
        disabled={pending}
        onPick={(account) => run(() => login(account, next))}
      />
    </div>
  );
}
