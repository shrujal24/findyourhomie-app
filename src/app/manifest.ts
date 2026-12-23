import type { MetadataRoute } from "next";
import { COLOR } from "@/lib/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "findyourhomie",
    short_name: "findyourhomie",
    description: "Find rooms and roommates who fit how you live.",
    // Welcome for visitors. src/proxy.ts sends signed-in people straight on to the app.
    start_url: "/",
    scope: "/",
    display: "standalone",
    // The phone's own launch screen uses these, so it runs into our splash screen. Pages set their own theme colour.
    background_color: COLOR.primary,
    theme_color: COLOR.primary,
    categories: ["lifestyle", "social"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
