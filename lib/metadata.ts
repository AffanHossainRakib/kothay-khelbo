import type { Metadata } from "next";

// Page title + description, mirrored into Open Graph so link previews match the page
// (a child page's `title` alone doesn't update the inherited openGraph.title).
export function pageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: { title: `${title} | Kothay Khelbo`, description },
  };
}
