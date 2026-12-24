import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/client";
import { returnTo, returnWith } from "@/lib/auth/return-to";
import { firstStop } from "@/lib/onboarding/first-stop";

/**
 * Google sign-in by way of Supabase's address. Only used until GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are
 * set. After that, people come back to ./google instead.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  if (searchParams.get("error") === "access_denied") return returnWith(request, "google_cancelled");
  const auth = await getAuth();
  if (!auth) return returnWith(request, "not_ready");
  if (!code) return returnWith(request, "google_failed");
  const { error } = await auth.exchangeCodeForSession(code);
  if (error) {
    console.error("auth: Google sign-in failed", error.code ?? error.name);
    return returnWith(request, "google_failed");
  }
  return returnTo(await firstStop());
}
