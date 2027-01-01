import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/help", "/guidelines"].map((path) => ({ url: SITE + path }));
}
