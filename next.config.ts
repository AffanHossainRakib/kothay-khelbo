import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // next/image may only load from here: Cloudinary uploads and Google profile photos.
  images: {
    remotePatterns: [
      new URL("https://res.cloudinary.com/**"),
      new URL("https://lh3.googleusercontent.com/**"),
      // Photos of the seeded venues (Unsplash licence, credited in the README).
      // Object form: these URLs carry size params (?w=1600), which the
      // new URL() form above would refuse (it means "no query string").
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
