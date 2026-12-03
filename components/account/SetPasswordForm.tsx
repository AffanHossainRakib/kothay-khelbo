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
import { setPassword } from "@/lib/auth/actions";
import { type SetPasswordInput, setPasswordSchema } from "@/lib/schemas/auth";

const FIELDS = [
  {
    name: "newPassword",
    label: "New password",
    hint: "At least 8 characters, with a letter and a digit.",
  },
  { name: "confirmPassword", label: "Confirm password" },
] as const;

// For players who signed up with Google and have no password yet.
export function SetPasswordForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<SetPasswordInput>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const onSubmit = (values: SetPasswordInput) =>
    startTransition(async () => {
      const result = await setPassword(values);
      if (result.ok) {
        toast.success("Password added", {
          description: "You can now log in with your email and password too.",
        });
        router.refresh(); // the card switches to "Change password"
        return;
      }
      toast.error("Password not added", { description: result.message });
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
                <FieldLabel htmlFor={`set-${f.name}`}>{f.label}</FieldLabel>
                <PasswordInput
                  {...field}
                  id={`set-${f.name}`}
                  autoComplete="new-password"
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
          variant="outline"
          disabled={pending}
          className="self-start"
        >
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? "Saving…" : "Add password"}
        </Button>
      </FieldGroup>
    </form>
  );
}
