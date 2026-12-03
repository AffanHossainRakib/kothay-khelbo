import Link from "next/link";
import { cn } from "@/lib/utils";

// Coral wordmark (DESIGN.md). Lower case on purpose; the link's accessible
// name keeps the proper spelling.
export function Logo({
  href = "/",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Kothay Khelbo home"
      className={cn(
        "rounded-md text-lg font-extrabold tracking-[-0.02em] whitespace-nowrap text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-[21px]",
        className,
      )}
    >
      <span translate="no">kothay khelbo</span>
    </Link>
  );
}
