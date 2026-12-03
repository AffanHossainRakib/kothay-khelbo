"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { clientFetch } from "@/lib/client-api";
import {
  type CatalogNameInput,
  catalogNameSchema,
} from "@/lib/schemas/settings";
import { revalidateCatalog } from "@/lib/venue-actions";

// Areas or sports: add a name, or remove one that no venue or field uses
// (the API answers 409 with a clear message otherwise).
export function CatalogList({
  kind,
  items,
}: {
  kind: "areas" | "sports";
  items: { id: string; name: string; count?: number }[];
}) {
  const router = useRouter();
  const label = kind === "areas" ? "area" : "sport";
  const form = useForm<CatalogNameInput>({
    resolver: zodResolver(catalogNameSchema),
    defaultValues: { name: "" },
  });

  const done = async (message: string) => {
    toast.success(message);
    await revalidateCatalog();
    router.refresh();
  };
  const add = useMutation({
    mutationFn: (v: CatalogNameInput) =>
      clientFetch(`/${kind}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(v),
      }),
    onSuccess: (_r, v) => {
      form.reset({ name: "" });
      return done(`${v.name} added`);
    },
    onError: (err) =>
      toast.error(`${label} not added`, { description: err.message }),
  });
  const remove = useMutation({
    mutationFn: (item: { id: string; name: string }) =>
      clientFetch(`/${kind}/${item.id}`, { method: "DELETE" }),
    onSuccess: (_r, item) => done(`${item.name} removed`),
    onError: (err) =>
      toast.error(`${label} not removed`, { description: err.message }),
  });

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-1 rounded-md border py-1 pr-1 pl-3 text-sm"
          >
            {item.name}
            {item.count !== undefined && (
              <span className="text-muted-foreground tabular-nums">
                ({item.count})
              </span>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label={`Remove ${item.name}`}
              disabled={remove.isPending}
              onClick={() => remove.mutate(item)}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <form
        onSubmit={form.handleSubmit((v) => add.mutate(v))}
        noValidate
        className="flex items-start gap-2"
      >
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="max-w-60">
              <FieldLabel htmlFor={`new-${kind}`} className="sr-only">
                New {label}
              </FieldLabel>
              <Input
                {...field}
                id={`new-${kind}`}
                placeholder={kind === "areas" ? "e.g. Uttara" : "e.g. Tennis"}
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button type="submit" variant="outline" disabled={add.isPending}>
          {add.isPending && <Spinner data-icon="inline-start" />}
          Add {label}
        </Button>
      </form>
    </div>
  );
}
