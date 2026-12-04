import type { Metadata } from "next";

// Public address of the web app; link previews and the sitemap need full URLs.
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Next.js replaces a parent's `openGraph` object instead of merging it, so a
// page that sets its own title would lose the site name and the share image.
// Every page spreads this base back in.
export const baseOpenGraph = {
  type: "website",
  siteName: "Kothay Khelbo",
  locale: "en_BD",
  images: [
    {
      url: "/opengraph-image", // app/opengraph-image.tsx
      width: 1200,
      height: 630,
      alt: "Kothay Khelbo: book a turf in Dhaka",
    },
  ],
} satisfies Metadata["openGraph"];

// Page title + description, mirrored into Open Graph so link previews match the page.
export function pageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      ...baseOpenGraph,
      title: `${title} | Kothay Khelbo`,
      description,
    },
  };
}
