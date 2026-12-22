import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are prerendered to static HTML unless they need request data.
  // Side effect worth knowing: recently visited tabs stay mounted but hidden,
  // so a swipe deck keeps its place when you switch tabs and come back.
  cacheComponents: true,
  partialPrefetching: true,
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
    ];
  },
};

export default nextConfig;
