import type { MetadataRoute } from "next";
import { COLOR } from "@/lib/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "findyourhomie",
    short_name: "findyourhomie",
    description: "Find rooms, and people who live like you do.",
    // Straight to the app, without a detour. src/proxy.ts sends visitors to Welcome.
    start_url: "/homies",
    scope: "/",
    display: "standalone",
    // The phone's own launch screen uses these, so it runs into our splash screen. Pages set their own theme colour.
    background_color: COLOR.primary,
    theme_color: COLOR.primary,
    categories: ["lifestyle", "social"],
    icons: [
      { src: "/icons/homie-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/homie-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/homie-maskable-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/homie-maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
