"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { type RegisterInput, registerSchema } from "@/lib/schemas/auth";
import { googleLogin } from "../../_actions/auth";
import { GoogleButton } from "../../_components/GoogleButton";
import { startRegister } from "../_actions/register";

const EMPTY: RegisterInput = { name: "", email: "", phone: "", password: "" };

type TextField = {
  name: Exclude<keyof RegisterInput, "password">;
  label: string;
  type: "text" | "email" | "tel";
  autoComplete: string;
  inputMode?: "email" | "tel";
  hint?: string;
};

const FIELDS: TextField[] = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    inputMode: "email",
  },
  {
    name: "phone",
    label: "Mobile number",
    type: "tel",
    autoComplete: "tel-national",
    inputMode: "tel",
    hint: "11 digits, like 01712345678. Venues use it to reach you about a booking.",
  },
];

export function DetailsStep({
  defaultValues = EMPTY,
  onSent,
}: {
  defaultValues?: RegisterInput;
  onSent: (details: RegisterInput) => void;
}) {
  const [pending, startTransition] = useTransition();
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues,
    mode: "onTouched",
  });

  const onSubmit = (values: RegisterInput) =>
    startTransition(async () => {
      const result = await startRegister(values);
      if (result.ok) {
        toast.success("Code sent", { description: `Check ${values.email}` });
        onSent(values);
        return;
      }
      for (const e of result.fieldErrors) {
        form.setError(e.path as keyof RegisterInput, { message: e.message });
      }
      toast.error("Couldn't send the code", { description: result.message });
    });

  const onGoogle = (token: string) =>
    startTransition(async () => {
      const result = await googleLogin(token);
      if (result && !result.ok) {
        toast.error("Google sign-up failed", { description: result.message });
      }
    });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        {FIELDS.map((f) => (
          <Controller
            key={f.name}
            name={f.name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`register-${f.name}`}>
                  {f.label}
                </FieldLabel>
                <Input
                  {...field}
                  id={`register-${f.name}`}
                  type={f.type}
                  inputMode={f.inputMode}
                  autoComplete={f.autoComplete}
                  spellCheck={f.type === "text"}
                  aria-invalid={fieldState.invalid}
                />
                {f.hint && <FieldDescription>{f.hint}</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="register-password">Password</FieldLabel>
              <PasswordInput
                {...field}
                id="register-password"
                autoComplete="new-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldDescription>
                At least 8 characters, with a letter and a digit.
              </FieldDescription>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? "Sending code…" : "Send verification code"}
        </Button>
        <FieldSeparator>or</FieldSeparator>
        <GoogleButton text="signup_with" onCredential={onGoogle} />
      </FieldGroup>
    </form>
  );
}
