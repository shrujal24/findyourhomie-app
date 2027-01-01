import "server-only";
import { headers } from "next/headers";

/** The address this is being served from, such as for links in a shared preview. */
export async function siteUrl() {
  const h = await headers(), host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

/** Our public address. Search engines and link previews of our own pages always use this one. */
export const SITE = "https://findyourhomie.app";
