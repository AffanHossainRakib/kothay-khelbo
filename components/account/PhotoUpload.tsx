"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { uploadWithProgress } from "@/lib/client-api";
import { PHOTO_TYPES, photoProblem } from "@/lib/schemas/auth";
import type { Me } from "@/types/user";
import { UserAvatar } from "./UserAvatar";

// Uploads as soon as a file is picked: preview at once, real progress from
// XMLHttpRequest through the BFF proxy, then the API stores it in Cloudinary
// and deletes the old photo.
export function PhotoUpload({
  name,
  photoUrl,
}: {
  name: string;
  photoUrl: string | null;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const uploading = progress !== null;

  // Free the preview's memory when it's replaced or the page closes.
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const onPick = (file: File | undefined) => {
    if (input.current) input.current.value = ""; // allow picking the same file again
    if (!file) return;
    const problem = photoProblem(file);
    if (problem) {
      toast.error("Photo not uploaded", { description: problem });
      return;
    }

    setPreview(URL.createObjectURL(file));
    setProgress(0);
    const form = new FormData();
    form.append("photo", file);
    uploadWithProgress<Me>("/users/me", form, setProgress)
      .then(() => {
        toast.success("Photo updated");
        router.refresh();
      })
      .catch((err: Error) => {
        setPreview(null);
        toast.error("Photo not uploaded", { description: err.message });
      })
      .finally(() => setProgress(null));
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-20 shrink-0">
        {preview ? (
          <Image
            src={preview}
            alt=""
            fill
            unoptimized
            className="rounded-full object-cover"
          />
        ) : (
          <UserAvatar
            name={name}
            photoUrl={photoUrl}
            className="size-20 text-xl"
            sizes="80px"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <input
          ref={input}
          type="file"
          accept={PHOTO_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => onPick(e.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          disabled={uploading}
          onClick={() => input.current?.click()}
        >
          {photoUrl || preview ? "Change photo" : "Add a photo"}
        </Button>
        {uploading ? (
          <div className="flex max-w-56 flex-col gap-1">
            <Progress value={progress} aria-label="Photo upload progress" />
            <span
              className="text-xs text-muted-foreground tabular-nums"
              aria-live="polite"
            >
              Uploading {progress}%
            </span>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            JPG, PNG or WebP, up to 1 MB.
          </p>
        )}
      </div>
    </div>
  );
}
