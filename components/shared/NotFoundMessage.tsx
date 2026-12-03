import Link from "next/link";
import { Button } from "@/components/ui/button";

// The 404 text, without header or footer (each not-found.tsx decides those).
export function NotFoundMessage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <p className="text-7xl font-extrabold tracking-[-0.03em] text-primary tabular-nums">
        404
      </p>
      <h1 className="text-2xl font-bold tracking-[-0.02em]">Page not found</h1>
      <p className="text-muted-foreground">
        The page you're looking for doesn't exist or has moved.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button asChild>
          <Link href="/">Go to the home page</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/contact">Contact us</Link>
        </Button>
      </div>
    </div>
  );
}
