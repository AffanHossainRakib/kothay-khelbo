"use client";

import { ImagePlusIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PHOTO_TYPES, photoProblem } from "@/lib/schemas/auth";
import { MAX_PHOTOS } from "@/lib/schemas/venue";

// Pick 1-3 venue photos (or `max` images, e.g. one trade licence) with instant
// previews. The files upload later, with the form or with "Replace photos";
// `progress` shows that.
export function PhotoPicker({
  files,
  onChange,
  progress,
  max = MAX_PHOTOS,
  label = "photo",
  hint = `1 to ${MAX_PHOTOS} photos showing the playing area. JPG, PNG or WebP, up to 1 MB each. The first one is the cover.`,
}: {
  files: File[];
  onChange: (files: File[]) => void;
  progress: number | null;
  max?: number;
  label?: string;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const previews = useMemo(
    () => files.map((f) => URL.createObjectURL(f)),
    [files],
  );
  // Free the preview memory when the list changes or the page closes.
  useEffect(
    () => () => {
      for (const p of previews) URL.revokeObjectURL(p);
    },
    [previews],
  );

  const add = (picked: FileList | null) => {
    // Copy first: emptying the input (so the same file can be picked again)
    // also empties `picked`, which is the input's own list.
    const list = Array.from(picked ?? []);
    if (input.current) input.current.value = "";
    const good: File[] = [];
    for (const file of list) {
      const problem = photoProblem(file);
      if (problem)
        toast.error(`${file.name} not added`, { description: problem });
      else good.push(file);
    }
    const next = [...files, ...good];
    if (next.length > max) {
      toast.error(`Only ${max} ${label}${max === 1 ? "" : "s"} allowed`, {
        description: "The first ones you picked were kept.",
      });
    }
    onChange(next.slice(0, max));
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {previews.map((src, i) => (
          <li
            key={src}
            className="relative aspect-4/3 overflow-hidden rounded-xl border bg-muted"
          >
            <Image
              src={src}
              alt={`New ${label} ${i + 1}`}
              fill
              unoptimized
              className="object-cover"
            />
            {i === 0 && max > 1 && (
              <span className="absolute bottom-2 left-2 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium">
                Cover
              </span>
            )}
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute top-2 right-2"
              aria-label={`Remove ${label} ${i + 1}`}
              disabled={progress !== null}
              onClick={() => onChange(files.filter((_, j) => j !== i))}
            >
              <XIcon />
            </Button>
          </li>
        ))}
        {files.length < max && (
          <li>
            <button
              type="button"
              disabled={progress !== null}
              onClick={() => input.current?.click()}
              className="flex aspect-4/3 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-50"
            >
              <ImagePlusIcon aria-hidden className="size-6" />
              Add {label}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={input}
        type="file"
        multiple={max > 1}
        accept={PHOTO_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => add(e.target.files)}
      />
      {progress !== null ? (
        <div className="flex max-w-sm flex-col gap-1">
          <Progress value={progress} aria-label="Photo upload progress" />
          <span
            className="text-xs text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            Uploading {progress}%
          </span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
