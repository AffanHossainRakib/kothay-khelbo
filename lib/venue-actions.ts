"use server";

import { updateTag } from "next/cache";

// Called by owner and admin screens after a venue, field or approval change
// through the /api proxy, so the cached public pages (venue page, area counts)
// show the change at once. Clearing a cache is harmless, so no auth check.
export async function revalidateVenue(id: string) {
  updateTag(`venue:${id}`);
  updateTag("areas");
}

// After an admin adds or removes an area or sport in Settings.
export async function revalidateCatalog() {
  updateTag("areas");
  updateTag("sports");
}
