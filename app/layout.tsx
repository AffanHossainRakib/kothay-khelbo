import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

// Figtree for everything (DESIGN.md). Variable font, so every weight is one file.
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const description =
  "See which turfs and courts are free in Aftabnagar, Rampura, Motijheel and Wari, book an hour and pay online.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "Kothay Khelbo: book a turf in Dhaka",
    template: "%s | Kothay Khelbo",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Kothay Khelbo",
    locale: "en_BD",
    title: "Kothay Khelbo: book a turf in Dhaka",
    description,
  },
};

// Browser UI colour (mobile address bar) follows the background tokens.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // next-themes sets the theme class on <html> before React hydrates.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${figtree.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-background px-4 py-2 text-sm font-semibold shadow-float focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:ring-3 focus:ring-ring/50"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
