import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { apiFetchPage } from "@/lib/api";
import { siteUrl } from "@/lib/metadata";
import type { VenueCard } from "@/types/venue";

const PAGES = [
  "/",
  "/venues",
  "/how-it-works",
  "/about",
  "/faq",
  "/contact",
  "/list-your-venue",
];

// Approved venues only (the public list hides the rest). Rebuilt every few hours.
// ponytail: first 50 venues (the API's max page size); page through when there are more.
async function venueIds() {
  "use cache";
  cacheLife("hours");
  const { data } = await apiFetchPage<VenueCard>("/venues?limit=50");
  return data.map((venue) => venue.id);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ids = await venueIds();
  return [
    ...PAGES.map((path) => ({ url: `${siteUrl}${path}` })),
    ...ids.map((id) => ({ url: `${siteUrl}/venues/${id}` })),
  ];
}
