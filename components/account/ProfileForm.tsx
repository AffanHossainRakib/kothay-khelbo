"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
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
import { clientFetch } from "@/lib/client-api";
import { ApiRequestError } from "@/lib/errors";
import { type ProfileInput, profileSchema } from "@/lib/schemas/auth";
import type { Me } from "@/types/user";

// Saved through the BFF proxy (PATCH /api/users/me) with a TanStack mutation;
// router.refresh() then re-renders the server parts (header name, avatar).
export function ProfileForm({
  email,
  defaultValues,
}: {
  email: string;
  defaultValues: ProfileInput;
}) {
  const router = useRouter();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues,
    mode: "onTouched",
  });

  const save = useMutation({
    mutationFn: ({ name, phone }: ProfileInput) =>
      clientFetch<Me>("/users/me", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        // An empty phone means "leave it as it is".
        body: JSON.stringify({ name, ...(phone ? { phone } : {}) }),
      }),
    onSuccess: (_res, values) => {
      toast.success("Profile saved");
      form.reset(values);
      router.refresh();
    },
    onError: (err) => {
      if (err instanceof ApiRequestError) {
        for (const e of err.errors) {
          form.setError(e.path as keyof ProfileInput, { message: e.message });
        }
      }
      toast.error("Profile not saved", { description: err.message });
    },
  });

  return (
    <form onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                {...field}
                id="profile-name"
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
              <FieldLabel htmlFor="profile-phone">Mobile number</FieldLabel>
              <Input
                {...field}
                id="profile-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Field data-disabled>
          <FieldLabel htmlFor="profile-email">Email</FieldLabel>
          <Input id="profile-email" value={email} disabled readOnly />
          <FieldDescription>
            Your email is your login and can't be changed.
          </FieldDescription>
        </Field>
        <Button type="submit" disabled={save.isPending} className="self-start">
          {save.isPending && <Spinner data-icon="inline-start" />}
          {save.isPending ? "Saving…" : "Save changes"}
        </Button>
      </FieldGroup>
    </form>
  );
}
