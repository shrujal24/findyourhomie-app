import "server-only";

/**
 * Supabase settings, read when a request arrives rather than at build time. None of them reach the
 * browser, so they have no NEXT_PUBLIC_ prefix.
 */
export function authConfig() {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return { url, publishableKey, secretKey: process.env.SUPABASE_SECRET_KEY };
}

/** Where people land once they are signed in. */
export const HOME = "/homies";
/** Where a new account goes first. */
export const ONBOARDING = "/onboarding";
