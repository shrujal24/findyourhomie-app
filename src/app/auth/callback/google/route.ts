import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/client";
import { GOOGLE_COOKIE } from "@/lib/auth/cookies";
import { finishGoogle } from "@/lib/auth/google";
import { returnTo, returnWith } from "@/lib/auth/return-to";
import { firstStop } from "@/lib/onboarding/first-stop";

/** Google sends people back here. See src/lib/auth/google.ts for how it works. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const store = await cookies();
  const attempt = store.get(GOOGLE_COOKIE)?.value;
  store.delete(GOOGLE_COOKIE); // Each attempt works once.

  if (searchParams.get("error") === "access_denied") return returnWith(request, "google_cancelled");
  const auth = await getAuth();
  if (!auth) return returnWith(request, "not_ready");
  const google = await finishGoogle(searchParams, attempt);
  if (!google) return returnWith(request, "google_failed");
  const { error } = await auth.signInWithIdToken({ provider: "google", ...google });
  if (error) {
    console.error("auth: Supabase refused Google's sign-in", error.code ?? error.name);
    return returnWith(request, "google_failed");
  }
  return returnTo(await firstStop());
}
