import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/client";
import { HOME } from "@/lib/auth/config";
import { FROM_COOKIE } from "@/lib/auth/cookies";
import type { ProblemCode } from "@/lib/auth/problems";

/** Google sends people back here with a one-time code, which we swap for a session. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  // A relative address keeps people on whichever domain they came from.
  const to = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "private, no-store" } });
  const problem = (reason: ProblemCode) => to(`${request.cookies.get(FROM_COOKIE)?.value === "/sign-up" ? "/sign-up" : "/log-in"}?problem=${reason}`);

  if (searchParams.get("error") === "access_denied") return problem("google_cancelled");
  const auth = await getAuth();
  if (!auth) return problem("not_ready");
  if (!code) return problem("google_failed");
  const { error } = await auth.exchangeCodeForSession(code);
  if (error) {
    console.error("auth: Google sign-in failed", error.code ?? error.name);
    return problem("google_failed");
  }
  return to(HOME);
}
