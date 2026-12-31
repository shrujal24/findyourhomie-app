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

/** Null until both are set. Google sign-in then goes through Supabase's address instead of ours. */
export function googleConfig() {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
}

/** Our signing key for phone notifications. Null until it is set, and then the app doesn't offer them. */
export function pushConfig() {
  const config = authConfig(), key = process.env.PUSH_PRIVATE_KEY;
  // Tests run against a stand-in on this computer, for phones too.
  return config?.secretKey && key ? { key, url: config.url, secretKey: config.secretKey, local: config.url.startsWith("http://") } : null;
}

/** Where people land once they are signed in. */
export const HOME = "/homies";
/** Where a new account goes first. */
export const ONBOARDING = "/onboarding";
