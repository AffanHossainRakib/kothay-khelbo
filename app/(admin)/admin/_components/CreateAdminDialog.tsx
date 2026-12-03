"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { UserPlusIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import { ApiRequestError } from "@/lib/errors";
import { type CreateAdminInput, createAdminSchema } from "@/lib/schemas/auth";

const FIELDS = [
  { name: "name", label: "Full name", type: "text", autoComplete: "off" },
  { name: "email", label: "Email", type: "email", autoComplete: "off" },
  {
    name: "phone",
    label: "Mobile number (optional)",
    type: "tel",
    autoComplete: "off",
  },
] as const;

// The new admin gets a temporary password by email and must change it on
// first login. Moves to /admin/users when that page exists (feature 8).
export function CreateAdminDialog() {
  const [open, setOpen] = useState(false);
  const form = useForm<CreateAdminInput>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: { name: "", email: "", phone: "" },
    mode: "onTouched",
  });

  const create = useMutation({
    mutationFn: ({ phone, ...rest }: CreateAdminInput) =>
      clientFetch("/users/admins", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...rest, ...(phone && { phone }) }),
      }),
    onSuccess: (_r, v) => {
      toast.success("Admin created", {
        description: `We emailed ${v.email} a temporary password.`,
      });
      form.reset();
      setOpen(false);
    },
    onError: (err) => {
      if (err instanceof ApiRequestError && err.status === 409) {
        form.setError("email", { message: err.message });
      }
      toast.error("Admin not created", { description: err.message });
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!create.isPending) setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <UserPlusIcon data-icon="inline-start" />
          Create admin
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create an admin</DialogTitle>
          <DialogDescription>
            They get a temporary password by email and choose their own on first
            login. Admins can approve venues and manage users.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={form.handleSubmit((v) => create.mutate(v))}>
          <FieldGroup>
            {FIELDS.map((f) => (
              <Controller
                key={f.name}
                name={f.name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`admin-${f.name}`}>
                      {f.label}
                    </FieldLabel>
                    <Input
                      {...field}
                      id={`admin-${f.name}`}
                      type={f.type}
                      autoComplete={f.autoComplete}
                      spellCheck={f.name === "email" ? false : undefined}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            ))}
            <DialogFooter>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Spinner data-icon="inline-start" />}
                {create.isPending ? "Creating…" : "Create and email"}
              </Button>
            </DialogFooter>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
