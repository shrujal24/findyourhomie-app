import type { MetadataRoute } from "next";
import { COLOR } from "@/lib/tokens";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "findyourhomie",
    short_name: "findyourhomie",
    description: "Find rooms and roommates who fit how you live.",
    start_url: "/homies",
    scope: "/",
    display: "standalone",
    background_color: COLOR.canvas,
    theme_color: COLOR.canvas,
    categories: ["lifestyle", "social"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
