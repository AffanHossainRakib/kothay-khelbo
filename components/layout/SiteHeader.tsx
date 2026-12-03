import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getAreas, getSports } from "@/lib/venues";
import { AccountDropdown } from "./AccountDropdown";
import { AccountMenu } from "./AccountMenu";
import { HeaderSearch, HeaderSearchForm } from "./HeaderSearch";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

// Public header: wordmark, the segmented search (centre on desktop, its own
// row on phones), "List your venue" and the menu pill. Areas and sports are
// cached; the search reads the URL and the menu reads the cookie, so both
// stream in behind fallbacks that look the same.
export async function SiteHeader() {
  const [areas, sports] = await Promise.all([getAreas(), getSports()]);
  const search = (
    <Suspense fallback={<HeaderSearchForm areas={areas} sports={sports} />}>
      <HeaderSearch areas={areas} sports={sports} />
    </Suspense>
  );

  return (
    <header className="z-40 border-b bg-background lg:sticky lg:top-0">
      <div className="page-wrap grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 py-3 lg:grid-cols-[1fr_auto_1fr] lg:py-4">
        <Logo className="col-start-1 row-start-1 justify-self-start" />
        <div className="col-span-2 col-start-1 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          {search}
        </div>
        <div className="col-start-2 row-start-1 flex items-center justify-end gap-1 lg:col-start-3">
          <Button
            asChild
            variant="ghost"
            className="hidden rounded-full xl:inline-flex"
          >
            <Link href="/list-your-venue">List your venue</Link>
          </Button>
          <ThemeToggle />
          <Suspense fallback={<AccountDropdown user={null} />}>
            <AccountMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
