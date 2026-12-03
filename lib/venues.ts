import { cacheLife, cacheTag } from "next/cache";
import type { Review } from "@/types/refund";
import type { Area, Sport, VenueCard, VenueDetail } from "@/types/venue";
import { apiFetch, apiFetchPage } from "./api";
import { ApiRequestError } from "./errors";
import { type VenueSearch, venueSearchQuery } from "./schemas/venue";

// Public venue data for Server Components.
// Areas, sports and a venue's details change rarely: cached with tags that
// lib/venue-actions.ts clears after an owner or admin changes them.
// Search results depend on the URL and are already cached by the API in Redis,
// so they're fetched live (inside <Suspense>).

export async function getAreas() {
  "use cache";
  cacheTag("areas");
  cacheLife("hours");
  return apiFetch<Area[]>("/areas");
}

export async function getSports() {
  "use cache";
  cacheTag("sports");
  cacheLife("days");
  return apiFetch<Sport[]>("/sports");
}

// null = not found or not approved (the page shows its 404).
export async function getVenue(id: string) {
  "use cache";
  cacheTag(`venue:${id}`);
  cacheLife("hours");
  try {
    return await apiFetch<VenueDetail>(`/venues/${encodeURIComponent(id)}`);
  } catch (err) {
    if (
      err instanceof ApiRequestError &&
      (err.status === 404 || err.status === 400)
    ) {
      return null;
    }
    throw err;
  }
}

// The latest reviews; cleared with the venue's tag after a new review.
export async function getVenueReviews(id: string) {
  "use cache";
  cacheTag(`venue:${id}`);
  cacheLife("hours");
  return apiFetchPage<Review>(
    `/venues/${encodeURIComponent(id)}/reviews?limit=6`,
  );
}

export const VENUES_PER_PAGE = 12; // fills the 4, 3, 2 and 1 column grids

export async function searchVenues(
  search: Partial<VenueSearch>,
  limit = VENUES_PER_PAGE,
) {
  const query = venueSearchQuery(search);
  return apiFetchPage<VenueCard>(
    `/venues?limit=${limit}${query ? `&${query}` : ""}`,
    { cache: "no-store" },
  );
}
