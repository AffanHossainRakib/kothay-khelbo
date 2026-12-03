"use client";

import { LayoutGridIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { parseVenueSearch, venueSearchQuery } from "@/lib/schemas/venue";
import { cn } from "@/lib/utils";
import type { Sport } from "@/types/venue";
import { SportIcon } from "./SportIcon";

type Props = { sports: Sport[] };

// Row of sport tabs with icons (home and /venues). Plain links into the venue
// search, so they work without JS. On /venues they keep the other filters and
// mark the chosen sport ("All sports" when none); `SportTabLinks` without the
// URL is the home page version and the Suspense fallback.
export function SportTabs(props: Props) {
  const params = useSearchParams();
  return <SportTabLinks {...props} params={params.toString()} />;
}

export function SportTabLinks({
  sports,
  params = "",
}: Props & { params?: string }) {
  const search = parseVenueSearch(
    Object.fromEntries(new URLSearchParams(params)),
  );
  const current = search.sport.length === 1 ? search.sport[0] : undefined;
  const href = (sport: string[]) => {
    const q = venueSearchQuery({ ...search, sport, page: 1 });
    return q ? `/venues?${q}` : "/venues";
  };

  return (
    <nav
      aria-label="Sports"
      className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex gap-7 sm:gap-9">
        <Tab href={href([])} active={search.sport.length === 0}>
          <LayoutGridIcon aria-hidden className="size-6" strokeWidth={1.8} />
          All sports
        </Tab>
        {sports.map((s) => (
          <Tab key={s.slug} href={href([s.slug])} active={current === s.slug}>
            <SportIcon slug={s.slug} className="size-6" />
            {s.name}
          </Tab>
        ))}
      </ul>
    </nav>
  );
}

function Tab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="shrink-0">
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex flex-col items-center gap-2 border-b-2 border-transparent pt-1 pb-3 text-[13px] font-semibold text-muted-foreground outline-none transition-colors hover:border-border hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
          active && "border-foreground text-foreground hover:border-foreground",
        )}
      >
        {children}
      </Link>
    </li>
  );
}
