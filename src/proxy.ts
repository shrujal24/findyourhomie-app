import { NextResponse, type NextRequest } from "next/server";
import { createAuth, visitorIp } from "@/lib/auth/client";
import { authConfig, HOME } from "@/lib/auth/config";
import { LINK_COOKIE, sharedLink } from "@/lib/auth/cookies";

// Runs before a page is served (Next.js called this "middleware" before version 16). It renews the
// session when it's about to run out, which is what keeps people signed in.

/** Signed-in people skip these. */
const SIGNED_OUT_ONLY = ["/", "/sign-up", "/verify-email", "/create-password", "/log-in", "/forgot-password", "/reset-password"];

/** These save to an account, or show what is in one. */
const ACCOUNT_ONLY = ["/onboarding", "/post-room", "/share-story", "/admin", "/suspended", "/me", "/chats"];
/** The five tabs, and Stories. Visitors start at Welcome, where they can sign up or log in. */
const TABS = ["/homies", "/rooms", "/chats", "/likes", "/stories", "/me"];
/** Shared rooms and stories do too, and open once they are in. */
const isShared = (path: string) => /^\/[rs]\//.test(path);
const LINK_SECONDS = 2 * 60 * 60;

/** Where a visitor goes instead of this page, if it isn't for them. */
const insteadOf = (path: string) =>
  TABS.includes(path) || isShared(path) ? "/" : ACCOUNT_ONLY.some((page) => path === page || path.startsWith(`${page}/`)) ? "/log-in" : null;

function sendTo(to: string, request: NextRequest) {
  const redirect = NextResponse.redirect(new URL(to, request.url)), link = sharedLink(request.nextUrl.pathname);
  if (link) redirect.cookies.set(LINK_COOKIE, link, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", maxAge: LINK_SECONDS, path: "/" });
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

const isSession = ({ name, value }: { name: string; value: string }) => name.startsWith("sb-") && name.includes("-auth-token") && value !== "";

/** Set MAINTENANCE=on in Vercel and redeploy to close every page while something big is fixed. */
const closed = () => process.env.MAINTENANCE === "on";

export async function proxy(request: NextRequest) {
  if (closed()) return NextResponse.rewrite(new URL("/maintenance", request.url), { status: 503, headers: { "Retry-After": "600", "Cache-Control": "no-store" } });
  let response = NextResponse.next({ request });
  const instead = request.method === "GET" && authConfig() ? insteadOf(request.nextUrl.pathname) : null;
  // No session cookie means nobody to look up, so visitors don't wait for Supabase.
  if (!request.cookies.getAll().some(isSession)) return instead ? sendTo(instead, request) : response;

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
  // A session that ran out for good has had its cookies cleared above. One we just couldn't check keeps them, and its page says so.
  const over = !data?.claims && !request.cookies.getAll().some(isSession);
  const to = over ? instead : data?.claims && request.method === "GET" && SIGNED_OUT_ONLY.includes(request.nextUrl.pathname) ? HOME : null;
  if (to) {
    const redirect = sendTo(to, request);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }
  return response;
}

export const config = {
  // Pages only: not build files, images, the service worker or the sign-in callback.
  matcher: ["/((?!_next/|auth/callback|offline|.*\\..*).*)"],
};
