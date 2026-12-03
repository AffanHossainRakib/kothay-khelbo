"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { Sport, VenueDetail } from "@/types/venue";
import { FieldForm } from "./FieldForm";
import { useVenueMutation } from "./useVenueMutation";

// Fields tab: edit or remove each field, or add a new one (max 10).
export function FieldsTab({
  venue,
  sports,
}: {
  venue: VenueDetail;
  sports: Sport[];
}) {
  const [adding, setAdding] = useState(false);
  const save = useVenueMutation(venue.id, "Field saved", "Field not saved");
  const remove = useVenueMutation(
    venue.id,
    "Field removed",
    "Field not removed",
  );
  const add = useVenueMutation(venue.id, "Field added", "Field not added");

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Peak prices apply from 6 PM to closing and all day on Friday and
        Saturday. Price changes apply to new bookings only.
      </p>
      {venue.fields.map((f) => (
        <FieldForm
          key={`${f.id}-${f.basePrice}-${f.peakPrice}-${f.name}`}
          id={f.id}
          sports={sports}
          defaultValues={{
            name: f.name,
            sportId: f.sport.id,
            basePrice: f.basePrice,
            peakPrice: f.peakPrice,
          }}
          onSubmit={(body) =>
            save.mutate({ path: `/fields/${f.id}`, method: "PATCH", body })
          }
          actions={() => (
            <>
              <Button type="submit" variant="outline" disabled={save.isPending}>
                {save.isPending && save.variables?.path.endsWith(f.id) && (
                  <Spinner data-icon="inline-start" />
                )}
                Save
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    disabled={venue.fields.length === 1 || remove.isPending}
                    title={
                      venue.fields.length === 1
                        ? "A venue needs at least one field"
                        : undefined
                    }
                  >
                    Remove<span className="sr-only"> {f.name}</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remove {f.name}?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Players won't be able to book it any more. Past bookings
                      on it are kept.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep it</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={() =>
                        remove.mutate({
                          path: `/fields/${f.id}`,
                          method: "DELETE",
                        })
                      }
                    >
                      Remove field
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        />
      ))}

      {adding ? (
        <FieldForm
          id="new-field"
          sports={sports}
          defaultValues={{
            name: `Field ${String.fromCharCode(65 + venue.fields.length)}`,
            sportId: venue.fields[0]?.sport.id ?? "",
            basePrice: Number.NaN,
            peakPrice: Number.NaN,
          }}
          onSubmit={(body) =>
            add.mutate(
              { path: `/venues/${venue.id}/fields`, method: "POST", body },
              { onSuccess: () => setAdding(false) },
            )
          }
          actions={() => (
            <>
              <Button type="submit" disabled={add.isPending}>
                {add.isPending && <Spinner data-icon="inline-start" />}
                Add
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setAdding(false)}
              >
                Cancel
              </Button>
            </>
          )}
        />
      ) : (
        <Button
          variant="outline"
          className="self-start"
          disabled={venue.fields.length >= 10}
          onClick={() => setAdding(true)}
        >
          <PlusIcon data-icon="inline-start" />
          Add field
        </Button>
      )}
    </div>
  );
}
