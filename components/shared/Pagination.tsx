import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { ApiMeta } from "@/types/api";

// Link-based pages, so each page has its own URL (shareable, works without JS).
// `hrefFor(page)` builds the link with the page's other filters kept.
export function Pagination({
  meta,
  hrefFor,
  label = "results",
}: {
  meta: ApiMeta;
  hrefFor: (page: number) => string;
  label?: string;
}) {
  const pages = Math.max(1, Math.ceil(meta.total / meta.limit));
  if (pages <= 1) return null;
  const first = (meta.page - 1) * meta.limit + 1;
  const last = Math.min(meta.page * meta.limit, meta.total);

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        {first} to {last} of {meta.total} {label}
      </p>
      <div className="flex items-center gap-2">
        <PageLink
          page={meta.page - 1}
          disabled={meta.page <= 1}
          hrefFor={hrefFor}
          label="Previous"
        >
          <ChevronLeftIcon data-icon="inline-start" />
          Previous
        </PageLink>
        <span className="text-sm tabular-nums">
          Page {meta.page} of {pages}
        </span>
        <PageLink
          page={meta.page + 1}
          disabled={meta.page >= pages}
          hrefFor={hrefFor}
          label="Next"
        >
          Next
          <ChevronRightIcon data-icon="inline-end" />
        </PageLink>
      </div>
    </nav>
  );
}

function PageLink({
  page,
  disabled,
  hrefFor,
  label,
  children,
}: {
  page: number;
  disabled: boolean;
  hrefFor: (page: number) => string;
  label: string;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <Button variant="outline" disabled aria-label={`${label} page`}>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline">
      <Link href={hrefFor(page)} aria-label={`${label} page`} scroll>
        {children}
      </Link>
    </Button>
  );
}
