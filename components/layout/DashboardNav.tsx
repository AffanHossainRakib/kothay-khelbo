"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { type DashboardRole, dashboardNav, isActive } from "./nav-config";

type Props = { area: DashboardRole; path: string };

// One row of underlined tabs under the top bar (all screen sizes; scrolls
// sideways on phones). Hook-free so it can be the Suspense fallback.
export function TabLinks({ area, path }: Props) {
  const { items } = dashboardNav[area];
  return (
    <ul className="flex gap-6 sm:gap-8">
      {items.map((item, i) => {
        const active = isActive(path, item.href, i === 0);
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex h-12 items-center border-b-2 border-transparent text-sm font-semibold whitespace-nowrap text-muted-foreground outline-none transition-colors hover:border-border hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                active &&
                  "border-foreground text-foreground hover:border-foreground",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ActiveTabLinks({ area }: { area: DashboardRole }) {
  return <TabLinks area={area} path={usePathname()} />;
}
