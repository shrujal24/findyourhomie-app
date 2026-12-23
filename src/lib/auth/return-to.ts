import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { FROM_COOKIE } from "./cookies";
import type { ProblemCode } from "./problems";

/** Where people go after Google. A relative address keeps them on whichever domain they came from. */
export const returnTo = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "private, no-store" } });

/** Back to the screen they started from, with a reason it can explain. */
export const returnWith = (request: NextRequest, problem: ProblemCode) =>
  returnTo(`${request.cookies.get(FROM_COOKIE)?.value === "/sign-up" ? "/sign-up" : "/log-in"}?problem=${problem}`);
