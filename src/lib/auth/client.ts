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
export function createAuth(cookieMethods: CookieMethodsServer, visitorIp: string | null, cookieName?: string) {
  const config = authConfig();
  if (!config) return null;
  const forward = config.secretKey && visitorIp;
  return createServerClient(config.url, forward ? config.secretKey! : config.publishableKey, {
    cookies: cookieMethods,
    // Page scripts can't read the session, so a script injected into a page can't steal it.
    cookieOptions: { name: cookieName, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !config.url.startsWith("http://") },
    global: {
      headers: forward ? { "Sb-Forwarded-For": visitorIp } : {},
      fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
    },
  }).auth;
}

/** Vercel sets this header itself, so visitors can't fake it there. */
export const visitorIp = (from: Headers) => from.get("x-forwarded-for")?.split(",")[0].trim() || null;

/**
 * Holds the session of someone who has entered their code but not chosen a password yet. It has its own
 * short-lived cookie, which the rest of the app ignores, so an unfinished account is never signed in.
 */
const PENDING_COOKIE = "fyh-pending";
const PENDING_MINUTES = 15;

export async function getPendingAuth() {
  const [store, head] = await Promise.all([cookies(), headers()]);
  return createAuth(
    {
      getAll: () => store.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, { ...options, maxAge: options.maxAge === 0 ? 0 : PENDING_MINUTES * 60 })),
    },
    visitorIp(head),
    PENDING_COOKIE,
  );
}

/** Only for choosing which step to show. Supabase checks the session itself when the password is set. */
export const hasPending = async () => (await cookies()).getAll().some(({ name }) => name === PENDING_COOKIE || name === `${PENDING_COOKIE}.0`);

export async function clearPending() {
  const store = await cookies();
  store.getAll().filter(({ name }) => name.startsWith(PENDING_COOKIE)).forEach(({ name }) => store.delete(name));
}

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
