import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { googleConfig } from "./config";

// Google sign-in through our own address, so Google's screen names our site and not our Supabase project.
// 1. We send people to Google with a return address on our site.
// 2. Google sends them back with a one-time code. Our server swaps it for an ID token: a note signed by
//    Google saying who they are.
// 3. Supabase checks that note and signs them in.

const TIMEOUT_MS = 10_000;
const CALLBACK = "/auth/callback/google";

const secret = () => randomBytes(32).toString("base64url");
const sha256 = (value: string, encoding: "hex" | "base64url") => createHash("sha256").update(value).digest(encoding);

/**
 * Kept in a cookie page scripts can't read, and used once.
 * - state: proves the reply belongs to a sign-in started in this browser.
 * - verifier: makes a stolen code useless, because only we can finish with it.
 * - nonce: ties Google's note to this one sign-in, so an old note can't be reused.
 */
type Attempt = { state: string; verifier: string; nonce: string; redirect: string };

export function startGoogle(origin: string) {
  const config = googleConfig();
  if (!config) return null;
  const attempt: Attempt = { state: secret(), verifier: secret(), nonce: secret(), redirect: origin + CALLBACK };
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.id,
    redirect_uri: attempt.redirect,
    response_type: "code",
    scope: "openid email profile",
    state: attempt.state,
    nonce: sha256(attempt.nonce, "hex"),
    code_challenge: sha256(attempt.verifier, "base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return { url: url.toString(), cookie: JSON.stringify(attempt) };
}

/** Swaps Google's code for its signed note. Null if anything doesn't match. */
export async function finishGoogle(params: URLSearchParams, cookie: string | undefined) {
  const config = googleConfig();
  const attempt = read(cookie);
  const code = params.get("code");
  if (!config || !attempt || !code || !same(params.get("state") ?? "", attempt.state)) return null;
  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({ grant_type: "authorization_code", code, client_id: config.id, client_secret: config.secret, redirect_uri: attempt.redirect, code_verifier: attempt.verifier }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const reply = await response.json();
    if (response.ok && typeof reply.id_token === "string") return { token: reply.id_token as string, access_token: reply.access_token as string | undefined, nonce: attempt.nonce };
    // Google's short error name, such as invalid_client. Never the code or any token.
    console.error("auth: Google refused the code", response.status, typeof reply.error === "string" ? reply.error : "");
  } catch (error) {
    console.error("auth: Google could not be reached", error instanceof Error ? error.name : "");
  }
  return null;
}

function read(cookie: string | undefined): Attempt | null {
  try {
    const value = JSON.parse(cookie ?? "");
    return ["state", "verifier", "nonce", "redirect"].every((key) => typeof value?.[key] === "string" && value[key]) ? value : null;
  } catch {
    return null;
  }
}

const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(sha256(a, "hex")), Buffer.from(sha256(b, "hex")));
