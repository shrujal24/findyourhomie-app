import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are prerendered to static HTML unless they need request data.
  // Side effect worth knowing: recently visited tabs stay mounted but hidden,
  // so a swipe deck keeps its place when you switch tabs and come back.
  cacheComponents: true,
  partialPrefetching: true,
  // Homies and Me load for each person. Without this, every switch back to them would show the placeholder
  // again. Saving an answer or signing out still refreshes them straight away.
  experimental: { staleTimes: { dynamic: 300 } },
  // Lets a phone on the same Wi-Fi load the dev server. Development only.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // Browsers must always check for a newer service worker.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
      {
        // Keeps every vercel.app address out of search results: they hold sample people and test
        // builds. findyourhomie.app doesn't match, so the real site stays searchable.
        source: "/:path*",
        has: [{ type: "host", value: "(?:.+\\.)?vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
