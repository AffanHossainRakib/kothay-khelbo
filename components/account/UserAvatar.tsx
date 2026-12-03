import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// "Rafi Hasan" → "RH". Shown when there is no photo.
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

// Photo through next/image (Cloudinary or Google, allowed in next.config.ts), else initials.
export function UserAvatar({
  name,
  photoUrl,
  className,
  sizes = "32px",
}: {
  name: string;
  photoUrl: string | null;
  className?: string;
  sizes?: string;
}) {
  return (
    <Avatar className={className}>
      {photoUrl ? (
        <Image
          src={photoUrl}
          alt=""
          fill
          sizes={sizes}
          className="rounded-full object-cover"
        />
      ) : (
        <AvatarFallback>{initials(name)}</AvatarFallback>
      )}
    </Avatar>
  );
}
