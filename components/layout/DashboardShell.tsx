import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { AccountDropdown } from "./AccountDropdown";
import { AccountMenu } from "./AccountMenu";
import { ActiveTabLinks, TabLinks } from "./DashboardNav";
import { Logo } from "./Logo";
import { type DashboardRole, dashboardNav } from "./nav-config";
import { ThemeToggle } from "./ThemeToggle";

// One frame for the player, owner and admin areas ("hosting" style): top bar
// with the wordmark and the menu pill, then a row of underlined tabs. Only the
// tabs and the area label differ (nav-config.ts). proxy.ts has already checked
// the role.
export function DashboardShell({
  area,
  children,
}: {
  area: DashboardRole;
  children: React.ReactNode;
}) {
  const { label } = dashboardNav[area];

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <header className="border-b bg-background">
        <div className="page-wrap">
          <div className="flex h-16 items-center gap-3 sm:h-20">
            <Logo />
            <span className="border-l pl-3 text-sm font-semibold text-muted-foreground">
              {label}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <Button
                asChild
                variant="ghost"
                className="hidden rounded-full sm:inline-flex"
              >
                <Link href="/venues">Browse venues</Link>
              </Button>
              <ThemeToggle />
              <Suspense fallback={<AccountDropdown user={null} />}>
                <AccountMenu />
              </Suspense>
            </div>
          </div>
          <nav
            aria-label={`${label} menu`}
            className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
          >
            <Suspense fallback={<TabLinks area={area} path="" />}>
              <ActiveTabLinks area={area} />
            </Suspense>
          </nav>
        </div>
      </header>
      <main id="main" className="page-wrap flex-1 py-8">
        {children}
      </main>
    </div>
  );
}
