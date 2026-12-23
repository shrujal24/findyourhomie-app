import { NextResponse, type NextRequest } from "next/server";
import { createAuth, visitorIp } from "@/lib/auth/client";
import { authConfig, HOME } from "@/lib/auth/config";

// Runs before a page is served (Next.js called this "middleware" before version 16). It renews the
// session when it's about to run out, which is what keeps people signed in.

/** Signed-in people skip these. */
const SIGNED_OUT_ONLY = ["/", "/sign-up", "/verify-email", "/create-password", "/log-in", "/forgot-password", "/reset-password"];

/** Answers are saved to an account, so onboarding needs one. */
const needsAccount = (path: string) => path === "/onboarding" || path.startsWith("/onboarding/");

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  // No session cookie means nobody to look up, so visitors don't wait for Supabase.
  if (!request.cookies.getAll().some(({ name }) => name.startsWith("sb-") && name.includes("-auth-token"))) {
    return request.method === "GET" && needsAccount(request.nextUrl.pathname) && authConfig() ? NextResponse.redirect(new URL("/log-in", request.url)) : response;
  }

  const auth = createAuth(
    {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        // The page being rendered needs the new session as well as the browser.
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
    visitorIp(request.headers),
  );
  if (!auth) return response;

  // getClaims checks the signature. The cookie alone proves nothing, since anyone can write one.
  const { data } = await auth.getClaims().catch(() => ({ data: null }));
  if (data?.claims && request.method === "GET" && SIGNED_OUT_ONLY.includes(request.nextUrl.pathname)) {
    const redirect = NextResponse.redirect(new URL(HOME, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  return response;
}

export const config = {
  // Pages only: not build files, images, the service worker or the sign-in callback.
  matcher: ["/((?!_next/|auth/callback|offline|.*\\..*).*)"],
};
