import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { NotFoundMessage } from "@/components/shared/NotFoundMessage";

export const metadata: Metadata = { title: "Page not found" };

// Any URL that matches no route. Rendered inside the root layout only, so it
// brings its own header and footer.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex flex-1 flex-col">
        <NotFoundMessage />
      </main>
      <SiteFooter />
    </>
  );
}
