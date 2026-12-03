import Link from "next/link";
import { cn } from "@/lib/utils";

// Status filter as links (?status=PAID), so each tab has its own URL and the
// page is server-rendered. "" is the "All" tab.
export function StatusTabs({
  tabs,
  current,
  hrefFor,
}: {
  tabs: readonly { status: string; label: string }[];
  current: string;
  hrefFor: (status: string) => string;
}) {
  return (
    <nav
      aria-label="Filter by status"
      className="flex gap-6 overflow-x-auto border-b [scrollbar-width:none]"
    >
      {tabs.map((t) => (
        <Link
          key={t.label}
          href={hrefFor(t.status)}
          aria-current={t.status === current ? "page" : undefined}
          className={cn(
            "-mb-px shrink-0 border-b-2 border-transparent px-1 py-3 text-sm font-semibold text-muted-foreground outline-none hover:border-border hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
            t.status === current &&
              "border-foreground text-foreground hover:border-foreground",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

// Reads ?status= and ?page= against the allowed tabs.
export function readListParams<S extends string>(
  params: Record<string, string | string[] | undefined>,
  tabs: readonly { status: S }[],
) {
  const status = tabs.find((t) => t.status === params.status)?.status ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  return { status, page };
}

// "/admin/payments?status=PAID&page=2" with empty parts left out.
export function listHref(
  base: string,
  params: Record<string, string | number | undefined>,
) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v && !(k === "page" && v === 1)) q.set(k, String(v));
  }
  return `${base}${q.size ? `?${q}` : ""}`;
}
