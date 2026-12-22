import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { authConfig } from "./config";

const TIMEOUT_MS = 10_000;

/**
 * The sign-in half of Supabase. It returns only `.auth` on purpose: this client may carry the secret
 * key, which skips Row Level Security, so it must never be used to read or write tables.
 *
 * Why the secret key: Supabase limits attempts per IP address. Calls from our server would all share
 * one address, so we pass on the visitor's own, and Supabase only trusts that with the secret key.
 */
export function createAuth(cookieMethods: CookieMethodsServer, visitorIp: string | null) {
  const config = authConfig();
  if (!config) return null;
  const forward = config.secretKey && visitorIp;
  return createServerClient(config.url, forward ? config.secretKey! : config.publishableKey, {
    cookies: cookieMethods,
    // Page scripts can't read the session, so a script injected into a page can't steal it.
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !config.url.startsWith("http://") },
    global: {
      headers: forward ? { "Sb-Forwarded-For": visitorIp } : {},
      fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
    },
  }).auth;
}

/** Vercel sets this header itself, so visitors can't fake it there. */
export const visitorIp = (from: Headers) => from.get("x-forwarded-for")?.split(",")[0].trim() || null;

/** For Server Actions and Route Handlers. Null until Supabase is connected. */
export async function getAuth() {
  const [store, head] = await Promise.all([cookies(), headers()]);
  return createAuth(
    {
      getAll: () => store.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
    },
    visitorIp(head),
  );
}
