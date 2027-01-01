import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Search engines may read the public pages. Everything else needs an account anyway. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/me", "/chats", "/onboarding"] }, sitemap: `${SITE}/sitemap.xml` };
}
