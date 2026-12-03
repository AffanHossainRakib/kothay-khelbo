import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Photo } from "@/types/venue";

// Listing-style mosaic: the main photo on the left, up to two more stacked on
// the right (wide screens). Phones show the main photo only. Fixed aspect
// ratios, so nothing jumps while the images load.
export function VenueGallery({
  name,
  photos,
}: {
  name: string;
  photos: Photo[];
}) {
  const [main, ...rest] = photos;
  if (!main) return null;

  return (
    <div
      className={cn(
        "grid aspect-[4/3] gap-2 overflow-hidden rounded-xl sm:aspect-[2/1]",
        rest.length > 0 && "md:grid-cols-[2fr_1fr]",
      )}
    >
      <div className="relative bg-muted">
        <Image
          src={main.url}
          alt={`${name}: main photo`}
          fill
          priority
          sizes="(min-width: 1280px) 820px, (min-width: 768px) 66vw, 100vw"
          className="object-cover"
        />
      </div>
      {rest.length > 0 && (
        <div className="hidden gap-2 md:grid">
          {rest.map((photo, i) => (
            <div key={photo.url} className="relative bg-muted">
              <Image
                src={photo.url}
                alt={`${name}: photo ${i + 2}`}
                fill
                sizes="(min-width: 1280px) 410px, 33vw"
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
