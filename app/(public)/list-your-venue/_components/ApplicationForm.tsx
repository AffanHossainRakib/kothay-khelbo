"use client";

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
import { useApplicationDraft } from "@/stores/owner-application-draft";
import type { Area, Sport } from "@/types/venue";
import { EmailStep } from "./EmailStep";
import { OwnerStep } from "./OwnerStep";
import { Submitted } from "./Submitted";

const STEPS = [
  "Email",
  "You",
  "Venue",
  "Location & hours",
  "Fields",
  "Photos",
  "Review",
];

// Seven short steps, one multipart request at the end. The venue steps are the
// same components as the owner's "Add venue" wizard.
export function ApplicationForm({
  areas,
  sports,
}: {
  areas: Area[];
  sports: Sport[];
}) {
  const d = useApplicationDraft();
  const [hydrated, setHydrated] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);

  useEffect(() => {
    Promise.resolve(useApplicationDraft.persist.rehydrate()).then(() =>
      setHydrated(true),
    );
  }, []);

  const tokenValid = Boolean(
    d.token && d.tokenExpiresAt && d.tokenExpiresAt > Date.now(),
  );
  // Never show a step whose earlier data is missing (files are lost on reload).
  const step = Math.min(
    d.step,
    !tokenValid
      ? 0
      : !d.owner || d.licence.length === 0
        ? 1
        : !d.basics
          ? 2
          : !d.location
            ? 3
            : !d.fields
              ? 4
              : d.photos.length === 0
                ? 5
                : 6,
  );
  const back = () => d.setStep(step - 1);

  const submit = () => {
    if (!d.owner || !d.basics || !d.location || !d.fields || !d.token) return;
    if (!tokenValid) {
      toast.error("Your email check expired", {
        description: "Verify your email again; the rest is kept.",
      });
      d.setStep(0);
      return;
    }
    const form = new FormData();
    form.append("applicationToken", d.token);
    form.append(
      "data",
      JSON.stringify({
        owner: d.owner,
        venue: venueCreatePayload({
          ...d.basics,
          ...d.location,
          fields: d.fields,
        }),
      }),
    );
    form.append("tradeLicense", d.licence[0] as File);
    for (const p of d.photos) form.append("photos", p);

    setProgress(0);
    uploadWithProgress("/owner-applications", form, setProgress, "POST")
      .then(() => {
        setSubmitted(d.email ?? "");
        d.reset();
        useApplicationDraft.persist.clearStorage();
      })
      .catch((err: Error) =>
        toast.error("Application not sent", { description: err.message }),
      )
      .finally(() => setProgress(null));
  };

  if (submitted !== null) return <Submitted email={submitted} />;
  if (!hydrated) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="flex flex-col gap-6">
      <StepIndicator steps={STEPS} current={step} />
      <section
        aria-labelledby="step-title"
        className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6"
      >
        <h2 id="step-title" className="text-lg font-bold">
          {STEPS[step]}
        </h2>
        {step === 0 && (
          <EmailStep
            defaultEmail={d.email}
            onVerified={(email, token, minutes) =>
              d.save(
                { email, token, tokenExpiresAt: Date.now() + minutes * 60_000 },
                1,
              )
            }
          />
        )}
        {step === 1 && (
          <OwnerStep
            defaultValues={d.owner}
            licence={d.licence}
            onSubmit={(owner, licence) => d.save({ owner, licence }, 2)}
            onBack={back}
          />
        )}
        {step === 2 && (
          <BasicsForm
            defaultValues={d.basics ?? emptyBasics}
            onSubmit={(basics) => d.save({ basics }, 3)}
            submitLabel="Next: Location"
            onBack={back}
          />
        )}
        {step === 3 && (
          <LocationForm
            areas={areas}
            defaultValues={d.location ?? emptyLocation}
            onSubmit={(location) => d.save({ location }, 4)}
            submitLabel="Next: Fields"
            onBack={back}
          />
        )}
        {step === 4 && (
          <FieldsStep
            sports={sports}
            defaultFields={d.fields}
            onSubmit={({ fields }) => d.save({ fields }, 5)}
            onBack={back}
          />
        )}
        {step === 5 && (
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (d.photos.length === 0) toast.error("Add at least one photo");
              else d.setStep(6);
            }}
          >
            <PhotoPicker
              files={d.photos}
              onChange={(photos) => d.save({ photos })}
              progress={null}
            />
            <FormActions submitLabel="Next: Review" onBack={back} />
          </form>
        )}
        {step === 6 && d.owner && d.basics && d.location && d.fields && (
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <dl className="grid gap-1 rounded-xl border p-4 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="text-muted-foreground">Owner</dt>
              <dd>
                {d.owner.name} · {d.owner.phone}
              </dd>
              <dt className="text-muted-foreground">Email (login)</dt>
              <dd className="break-words">{d.email}</dd>
              <dt className="text-muted-foreground">Trade licence</dt>
              <dd>{d.owner.tradeLicenseNumber}</dd>
            </dl>
            <ReviewStep
              basics={d.basics}
              location={d.location}
              fields={d.fields}
              photoCount={d.photos.length}
              areas={areas}
              sports={sports}
              onEdit={(i) => d.setStep(i + 2)}
            />
            {progress !== null && (
              <div className="flex flex-col gap-1">
                <Progress value={progress} aria-label="Upload progress" />
                <span
                  className="text-xs text-muted-foreground tabular-nums"
                  aria-live="polite"
                >
                  Uploading {progress}%
                </span>
              </div>
            )}
            <FormActions
              submitLabel={progress !== null ? "Sending…" : "Send application"}
              pending={progress !== null}
              onBack={back}
            />
          </form>
        )}
      </section>
    </div>
  );
}
