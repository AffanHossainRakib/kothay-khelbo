"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { BasicsForm, emptyBasics } from "@/components/venue-form/BasicsForm";
import { FieldsStep } from "@/components/venue-form/FieldsStep";
import { FormActions } from "@/components/venue-form/FormActions";
import {
  emptyLocation,
  LocationForm,
} from "@/components/venue-form/LocationForm";
import { PhotoPicker } from "@/components/venue-form/PhotoPicker";
import { ReviewStep } from "@/components/venue-form/ReviewStep";
import { StepIndicator } from "@/components/venue-form/StepIndicator";
import { uploadWithProgress } from "@/lib/client-api";
import { venueCreatePayload } from "@/lib/schemas/venue";
import { useVenueDraft } from "@/stores/venue-draft";
import type { Area, Sport, VenueDetail } from "@/types/venue";

export const STEPS = [
  "Basics",
  "Location & hours",
  "Fields & prices",
  "Photos",
  "Review",
];

// Multi-step "Add venue" form. Each step checks its own Zod schema before
// moving on and saves into the Zustand draft, so Back keeps everything.
// Submit sends one multipart request (venue JSON + photos) with real progress.
export function VenueWizard({
  areas,
  sports,
}: {
  areas: Area[];
  sports: Sport[];
}) {
  const router = useRouter();
  const draft = useVenueDraft();
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    Promise.resolve(useVenueDraft.persist.rehydrate()).then(() =>
      setHydrated(true),
    );
  }, []);

  // Never show a later step whose earlier data is missing (e.g. after a reload
  // the photos are gone, so the review step sends the owner back to Photos).
  const step = Math.min(
    draft.step,
    !draft.basics
      ? 0
      : !draft.location
        ? 1
        : !draft.fields
          ? 2
          : draft.photos.length === 0
            ? 3
            : 4,
  );
  const back = () => draft.setStep(step - 1);

  const submit = () => {
    if (!draft.basics || !draft.location || !draft.fields) return;
    const form = new FormData();
    form.append(
      "data",
      JSON.stringify(
        venueCreatePayload({
          ...draft.basics,
          ...draft.location,
          fields: draft.fields,
        }),
      ),
    );
    for (const photo of draft.photos) form.append("photos", photo);

    setProgress(0);
    uploadWithProgress<VenueDetail>("/venues", form, setProgress, "POST")
      .then((venue) => {
        toast.success("Venue submitted for review", {
          description: `${venue.name} goes live once an admin approves it.`,
        });
        draft.reset();
        useVenueDraft.persist.clearStorage();
        router.push("/owner/venues");
        router.refresh();
      })
      .catch((err: Error) => {
        toast.error("Venue not submitted", { description: err.message });
      })
      .finally(() => setProgress(null));
  };

  if (!hydrated) return <Skeleton className="h-96 w-full max-w-3xl" />;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <StepIndicator steps={STEPS} current={step} />
      <section
        aria-labelledby="step-title"
        className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6"
      >
        <h2 id="step-title" className="text-lg font-bold">
          {STEPS[step]}
        </h2>
        {step === 0 && (
          <BasicsForm
            defaultValues={draft.basics ?? emptyBasics}
            onSubmit={(basics) => draft.save({ basics }, 1)}
            submitLabel="Next: Location"
          />
        )}
        {step === 1 && (
          <LocationForm
            areas={areas}
            defaultValues={draft.location ?? emptyLocation}
            onSubmit={(location) => draft.save({ location }, 2)}
            submitLabel="Next: Fields"
            onBack={back}
          />
        )}
        {step === 2 && (
          <FieldsStep
            sports={sports}
            defaultFields={draft.fields}
            onSubmit={({ fields }) => draft.save({ fields }, 3)}
            onBack={back}
          />
        )}
        {step === 3 && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.photos.length === 0) {
                toast.error("Add at least one photo");
                return;
              }
              draft.setStep(4);
            }}
            className="flex flex-col gap-4"
          >
            <PhotoPicker
              files={draft.photos}
              onChange={(photos) => draft.save({ photos })}
              progress={null}
            />
            <FormActions submitLabel="Next: Review" onBack={back} />
          </form>
        )}
        {step === 4 && draft.basics && draft.location && draft.fields && (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            className="flex flex-col gap-4"
          >
            <ReviewStep
              basics={draft.basics}
              location={draft.location}
              fields={draft.fields}
              photoCount={draft.photos.length}
              areas={areas}
              sports={sports}
              onEdit={draft.setStep}
            />
            {progress !== null && (
              <div className="flex flex-col gap-1">
                <Progress value={progress} aria-label="Upload progress" />
                <span
                  className="text-xs text-muted-foreground tabular-nums"
                  aria-live="polite"
                >
                  Uploading photos {progress}%
                </span>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              An admin checks new venues before they appear in search. You can
              still edit the venue while it waits.
            </p>
            <FormActions
              submitLabel={
                progress !== null ? "Submitting…" : "Submit for review"
              }
              pending={progress !== null}
              onBack={back}
            />
          </form>
        )}
      </section>
    </div>
  );
}
