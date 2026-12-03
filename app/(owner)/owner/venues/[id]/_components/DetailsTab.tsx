"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { BasicsForm } from "@/components/venue-form/BasicsForm";
import { LocationForm } from "@/components/venue-form/LocationForm";
import { PhotoPicker } from "@/components/venue-form/PhotoPicker";
import { uploadWithProgress } from "@/lib/client-api";
import { FACILITIES } from "@/lib/schemas/venue";
import { revalidateVenue } from "@/lib/venue-actions";
import type { Area, VenueDetail } from "@/types/venue";
import { useVenueMutation } from "./useVenueMutation";

// Details tab: the same forms as the wizard's first two steps, plus photos.
export function DetailsTab({
  venue,
  areas,
}: {
  venue: VenueDetail;
  areas: Area[];
}) {
  const save = useVenueMutation(venue.id, "Venue saved", "Venue not saved");
  const patch = (body: object) =>
    save.mutate({ path: `/venues/${venue.id}`, method: "PATCH", body });

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <Card title="Basics">
        <BasicsForm
          defaultValues={{
            name: venue.name,
            description: venue.description ?? "",
            facilities: FACILITIES.filter((f) => venue.facilities.includes(f)),
            rules: venue.rules ?? "",
          }}
          onSubmit={patch}
          submitLabel="Save basics"
          pending={save.isPending}
        />
      </Card>
      <Card title="Location and hours">
        <LocationForm
          areas={areas}
          defaultValues={{
            areaId: venue.area.id,
            address: venue.address,
            mapUrl: venue.mapUrl ?? "",
            openHour: venue.openHour,
            closeHour: venue.closeHour,
          }}
          onSubmit={patch}
          submitLabel="Save location and hours"
          pending={save.isPending}
        />
      </Card>
      <Card title="Photos">
        <PhotosEditor venue={venue} />
      </Card>
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border p-4 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

// Shows the current photos; picking new ones replaces all of them on save.
function PhotosEditor({ venue }: { venue: VenueDetail }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<number | null>(null);

  const upload = () => {
    const form = new FormData();
    for (const f of files) form.append("photos", f);
    setProgress(0);
    uploadWithProgress(`/venues/${venue.id}/photos`, form, setProgress, "PUT")
      .then(async () => {
        toast.success("Photos updated");
        setFiles([]);
        await revalidateVenue(venue.id);
        router.refresh();
      })
      .catch((err: Error) =>
        toast.error("Photos not updated", { description: err.message }),
      )
      .finally(() => setProgress(null));
  };

  return (
    <div className="flex flex-col gap-4">
      {files.length === 0 && (
        <ul className="grid grid-cols-3 gap-2">
          {venue.photos.map((p, i) => (
            <li
              key={p.url}
              className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted"
            >
              <Image
                src={p.url}
                alt={`Current photo ${i + 1}`}
                fill
                loading="eager"
                sizes="200px"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-muted-foreground">
        {files.length === 0
          ? "New photos replace all of the current ones."
          : "These will replace all of the current photos."}
      </p>
      <PhotoPicker files={files} onChange={setFiles} progress={progress} />
      {files.length > 0 && (
        <div className="flex gap-2">
          <Button onClick={upload} disabled={progress !== null}>
            {progress !== null && <Spinner data-icon="inline-start" />}
            Replace photos
          </Button>
          <Button
            variant="outline"
            onClick={() => setFiles([])}
            disabled={progress !== null}
          >
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
