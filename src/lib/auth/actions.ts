"use server";

import { isAuthRetryableFetchError, isAuthSessionMissingError, type AuthError } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { firstStop } from "@/lib/onboarding/first-stop";
import { clearPending, getAuth, getPendingAuth } from "./client";
import { ONBOARDING } from "./config";
import { EMAIL_COOKIE, FROM_COOKIE, GOOGLE_COOKIE } from "./cookies";
import { startGoogle } from "./google";
import type { AuthState, ProblemCode } from "./problems";
import { checkCode, checkEmail, checkNewPassword, cleanCode, cleanEmail } from "./validate";

// Server Actions: functions the browser calls like normal ones, but that run on our server. Each takes
// the previous state and a form, and returns the new state, which is what React's useActionState wants.

const fail = (problem: ProblemCode): AuthState => ({ status: "error", problem });
const go = (next: string): AuthState => ({ status: "success", next });

function explain(error: AuthError): AuthState {
  switch (error.code) {
    case "invalid_credentials": return fail("login_wrong");
    case "otp_expired": return fail("code_wrong");
    case "weak_password": return fail("password_weak");
    case "same_password": return fail("password_same");
    case "email_address_invalid": return fail("email_invalid");
    case "over_request_rate_limit":
    case "over_email_send_rate_limit": return fail("too_many");
    case "session_not_found":
    case "session_expired":
    case "reauthentication_needed": return fail("start_again");
  }
  if (error.status === 429) return fail("too_many");
  if (isAuthSessionMissingError(error)) return fail("start_again");
  // Logs the kind of error only, never the email or password.
  console.error("auth:", isAuthRetryableFetchError(error) ? "Supabase could not be reached" : (error.code ?? error.name), error.status);
  return fail("unavailable");
}

/**
 * Supabase sends one email a minute to each person. Hitting that limit means a code is already on its
 * way, and saying anything different would reveal that the account exists.
 */
const justSent = (error: AuthError) => error.code === "over_email_send_rate_limit" && /after \d+ second/.test(error.message);

async function remember(name: string, value: string, minutes: number) {
  (await cookies()).set(name, value, { httpOnly: true, sameSite: "lax", secure: (await headers()).get("x-forwarded-proto") === "https", maxAge: minutes * 60, path: "/" });
}
const recall = async (name: string) => (await cookies()).get(name)?.value;
async function forget() {
  (await cookies()).delete(EMAIL_COOKIE);
  await clearPending();
}

/**
 * Step 1 of signing up: email only. Supabase wants a password at this point, so it gets a random one
 * that nobody ever sees. The person chooses theirs in createPassword, after proving the email is theirs.
 * That way a stranger who signs up with someone else's email never has a password that works.
 */
export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const email = cleanEmail(form.get("email"));
  const problem = checkEmail(email);
  if (problem) return fail(problem);
  const auth = await getPendingAuth();
  if (!auth) return fail("not_ready");
  await clearPending();

  // The ending covers projects that ask for upper case, lower case, a digit and a symbol.
  const { data, error } = await auth.signUp({ email, password: `${randomBytes(32).toString("base64url")}aA1!` });
  // An email that already has an account gets the same answer as a new one.
  const known = error?.code === "user_already_exists" || error?.code === "email_exists";
  if (error && !known && !justSent(error)) return explain(error);
  if (data.session) {
    // Only happens if "Confirm email" is switched off in Supabase. Don't let unverified people in.
    await auth.signOut({ scope: "local" });
    await clearPending();
    console.error("auth: 'Confirm email' is off in Supabase");
    return fail("unavailable");
  }
  await remember(EMAIL_COOKIE, email, 60);
  return go("/verify-email");
}

export async function logIn(_: AuthState, form: FormData): Promise<AuthState> {
  const email = cleanEmail(form.get("email"));
  const password = String(form.get("password") ?? "");
  const problem = checkEmail(email) ?? (password ? null : "password_missing");
  if (problem) return fail(problem);
  const auth = await getAuth();
  if (!auth) return fail("not_ready");

  const { error } = await auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    // Right password, but they never entered their code. Send a fresh one and pick up from there.
    const { error: resendError } = await auth.resend({ type: "signup", email });
    if (resendError && !justSent(resendError)) return explain(resendError);
    await clearPending();
    await remember(EMAIL_COOKIE, email, 60);
    return go("/verify-email");
  }
  if (error) return explain(error);
  await forget();
  return go(await firstStop());
}

/** Step 2 of signing up. The right code leads to choosing a password. It doesn't sign anyone in. */
export async function verifyEmail(_: AuthState, form: FormData): Promise<AuthState> {
  const code = cleanCode(form.get("code"));
  const problem = checkCode(code);
  if (problem) return fail(problem);
  const [auth, email] = await Promise.all([getPendingAuth(), recall(EMAIL_COOKIE)]);
  if (!auth) return fail("not_ready");
  if (!email) return fail("start_again");

  const { data, error } = await auth.verifyOtp({ email, token: code, type: "email" });
  if (error) return explain(error);
  if (!data.session) return fail("unavailable");
  return go("/create-password");
}

/** Step 3 of signing up. */
export async function createPassword(_: AuthState, form: FormData): Promise<AuthState> {
  return finishWithPassword(form, ONBOARDING);
}

export async function resendEmailCode(): Promise<AuthState> {
  const [auth, email] = await Promise.all([getAuth(), recall(EMAIL_COOKIE)]);
  if (!auth) return fail("not_ready");
  if (!email) return fail("start_again");
  const { error } = await auth.resend({ type: "signup", email });
  return error && !justSent(error) ? explain(error) : { status: "success" };
}

/** Always gives the same answer, whether or not the account exists. */
export async function forgotPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const email = cleanEmail(form.get("email"));
  const problem = checkEmail(email);
  if (problem) return fail(problem);
  const auth = await getAuth();
  if (!auth) return fail("not_ready");
  const { error } = await auth.resetPasswordForEmail(email);
  if (error && !justSent(error)) return explain(error);
  await clearPending();
  await remember(EMAIL_COOKIE, email, 60);
  return go("/reset-password");
}

export async function resendResetCode(): Promise<AuthState> {
  const [auth, email] = await Promise.all([getAuth(), recall(EMAIL_COOKIE)]);
  if (!auth) return fail("not_ready");
  if (!email) return fail("start_again");
  const { error } = await auth.resetPasswordForEmail(email);
  return error && !justSent(error) ? explain(error) : { status: "success" };
}

/** Step 1 of a reset. Success without `next`: the same screen moves on to the new password. */
export async function checkResetCode(_: AuthState, form: FormData): Promise<AuthState> {
  const code = cleanCode(form.get("code"));
  const problem = checkCode(code);
  if (problem) return fail(problem);
  const [auth, email] = await Promise.all([getPendingAuth(), recall(EMAIL_COOKIE)]);
  if (!auth) return fail("not_ready");
  if (!email) return fail("start_again");
  const { data, error } = await auth.verifyOtp({ email, token: code, type: "recovery" });
  if (error) return explain(error);
  if (!data.session) return fail("unavailable");
  return { status: "success" };
}

/** Step 2 of a reset. */
export async function setNewPassword(_: AuthState, form: FormData): Promise<AuthState> {
  return finishWithPassword(form);
}

/**
 * Sets the password, then signs in for real. Only the session made by an accepted code can do this, so
 * being signed in on a borrowed phone isn't enough to change the password.
 */
async function finishWithPassword(form: FormData, next?: string): Promise<AuthState> {
  const password = String(form.get("password") ?? "");
  const problem = checkNewPassword(password);
  if (problem) return fail(problem);
  const [pending, auth] = await Promise.all([getPendingAuth(), getAuth()]);
  if (!pending || !auth) return fail("not_ready");
  const { error } = await pending.updateUser({ password });
  if (error) return explain(error);

  const { data: { session } } = await pending.getSession();
  const { error: sessionError } = session ? await auth.setSession(session) : { error: true };
  if (sessionError) {
    // The password is saved, so logging in with it works.
    await forget();
    return go("/log-in");
  }
  // Anyone who got in with an earlier password is signed out. This device stays in.
  const { error: othersError } = await auth.signOut({ scope: "others" });
  if (othersError) console.error("auth: other devices were not signed out", othersError.code);
  await forget();
  return go(next ?? (await firstStop()));
}

/** Starts Google sign-in. Another provider later means another small action like this one. */
export async function continueWithGoogle(_: AuthState, form: FormData): Promise<AuthState> {
  const auth = await getAuth();
  if (!auth) return fail("not_ready");
  // If Google is cancelled or fails, the callback returns people to the screen they came from.
  await remember(FROM_COOKIE, form.get("from") === "/sign-up" ? "/sign-up" : "/log-in", 60);
  const origin = (await headers()).get("origin");
  if (!origin) return fail("google_failed");
  const google = startGoogle(origin);
  if (google) {
    await remember(GOOGLE_COOKIE, google.cookie, 10);
    return go(google.url);
  }
  // Without our own Google keys, go by way of Supabase's address.
  const { data, error } = await auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback`, queryParams: { prompt: "select_account" } },
  });
  return error || !data.url ? fail("google_failed") : go(data.url);
}

/** Signs out this device only. */
export async function logOut(): Promise<AuthState> {
  const auth = await getAuth();
  if (!auth) return fail("not_ready");
  const { error } = await auth.signOut({ scope: "local" });
  if (error) console.error("auth: session was not revoked", error.code);
  await forget();
  return go("/");
}
