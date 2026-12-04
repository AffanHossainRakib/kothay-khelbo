import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/metadata";

// Search engines may crawl the public pages only. Dashboards, checkout and the
// API proxy need a login or a booking, so there is nothing to index there.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/owner",
        "/admin",
        "/checkout",
        "/payment",
        "/change-password",
        "/session-expired",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
