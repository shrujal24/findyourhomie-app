"use server";

import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { getAuth } from "./auth/client";
import { authConfig } from "./auth/config";
import { EMAIL_COOKIE } from "./auth/cookies";
import { checkCode, checkEmail, cleanCode, cleanEmail } from "./auth/validate";
import { call, done, run } from "./call";
import { getDb } from "./db";

export const readNotices = async (upTo: unknown) => Number.isSafeInteger(upTo) && done("read_notices", { up_to: upTo });

export async function askForHelp(message: unknown): Promise<"sent" | "too_many" | "signed_out" | "failed"> {
  if (typeof message !== "string" || !message.trim() || message.length > 1000) return "failed";
  const answer = await call("ask_for_help", { message });
  return !("problem" in answer) ? "sent" : answer.problem === "too_many" || answer.problem === "signed_out" ? answer.problem : "failed";
}

/**
 * Changing a password uses the same emailed code as a forgotten one, so being signed in on a borrowed phone isn't
 * enough. The reset screens are for signed-out people, so this device signs out first.
 */
export async function changePassword(): Promise<{ next: string } | { problem: "too_many" | "unavailable" }> {
  const [db, auth] = await Promise.all([getDb(), getAuth()]), email = "problem" in db ? null : db.claims.email;
  if (!auth || typeof email !== "string") return { problem: "unavailable" };
  const { error } = await auth.resetPasswordForEmail(email);
  // One email a minute: hitting that means a code is already on its way.
  if (error && !(error.code === "over_email_send_rate_limit" && /after \d+ second/.test(error.message))) { console.error("account: no code was sent", error.code); return { problem: error.status === 429 ? "too_many" : "unavailable" }; }
  await auth.signOut({ scope: "local" });
  (await cookies()).set(EMAIL_COOKIE, email, { httpOnly: true, sameSite: "lax", secure: (await headers()).get("x-forwarded-proto") === "https", maxAge: 3600, path: "/" });
  return { next: "/reset-password" };
}

export type EmailAnswer = { step: "sent" | "current" | "done" } | { problem: "email_invalid" | "same" | "taken" | "wait" | "too_many" | "code_incomplete" | "code_wrong" | "signed_out" | "unavailable" };
type AuthTrouble = { code?: string; status?: number; message: string; name: string };
function emailProblem(error: AuthTrouble): EmailAnswer {
  if (error.code === "email_exists" || error.code === "user_already_exists") return { problem: "taken" };
  if (error.code === "email_address_invalid" || error.code === "validation_failed") return { problem: "email_invalid" };
  if (error.code === "otp_expired") return { problem: "code_wrong" };
  // One email a minute. The address may have changed since the last one, so we can't say a code is on its way.
  if (error.code === "over_email_send_rate_limit" && /after \d+ second/.test(error.message)) return { problem: "wait" };
  if (error.status === 429) return { problem: "too_many" };
  if (["session_not_found", "session_expired", "AuthSessionMissingError"].includes(error.code ?? error.name)) return { problem: "signed_out" };
  // The kind of error only, never an address.
  console.error("account: the email was not changed", error.code ?? error.name);
  return { problem: "unavailable" };
}

/** Step 1 of changing an email. Supabase sends a code to the new address and another to the current one. Nothing has changed yet. */
export async function sendEmailCodes(to: unknown): Promise<EmailAnswer> {
  const email = cleanEmail(to);
  if (checkEmail(email)) return { problem: "email_invalid" };
  const [db, auth] = await Promise.all([getDb(), getAuth()]);
  if ("problem" in db || !auth) return { problem: "problem" in db && db.problem === "signed_out" ? "signed_out" : "unavailable" };
  if (email === db.claims.email) return { problem: "same" };
  const { error } = await auth.updateUser({ email });
  return error ? emailProblem(error) : { step: "sent" };
}

/** Steps 2 and 3: the code from the new address, then the one from the current address. The email changes after both. */
export async function confirmEmailCode(from: unknown, to: unknown, typed: unknown): Promise<EmailAnswer> {
  const email = cleanEmail(to), token = cleanCode(typed);
  if (checkEmail(email) || (from !== "new" && from !== "current")) return { problem: "unavailable" };
  if (checkCode(token)) return { problem: "code_incomplete" };
  const [db, auth] = await Promise.all([getDb(), getAuth()]);
  if ("problem" in db || !auth || !db.claims.email) return { problem: "problem" in db && db.problem === "signed_out" ? "signed_out" : "unavailable" };
  const { data, error } = await auth.verifyOtp({ email: from === "new" ? email : String(db.claims.email), token, type: "email_change" });
  if (error) return emailProblem(error);
  // A session only comes back once the change is complete.
  if (data.session) return data.session.user.email === email ? { step: "done" } : { problem: "unavailable" };
  return from === "new" ? { step: "current" } : { problem: "code_wrong" };
}

/** Deletes the account, everything in it and every photo. The files go first: Supabase keeps an account that still owns files. */
export async function deleteAccount(typed: unknown): Promise<"done" | "signed_out" | "failed"> {
  if (typeof typed !== "string" || typed.trim().toUpperCase() !== "DELETE") return "failed";
  const db = await getDb(), config = authConfig();
  if ("problem" in db) return db.problem === "signed_out" ? "signed_out" : "failed";
  if (!config?.secretKey) { console.error("account: the server key is missing, so nothing was deleted"); return "failed"; }
  // Asked as the person themselves, so it can only ever list their own files.
  const files = await run(db, "my_files", {});
  if ("problem" in files) return "failed";
  // The server key is needed to remove an account. It touches nothing but this person's own files and login.
  const server = createClient(config.url, config.secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const byBucket = Map.groupBy(files.data as { bucket: string; name: string }[], (f) => f.bucket);
  for (const [bucket, mine] of byBucket) for (let i = 0; i < mine.length; i += 500) {
    const { error } = await server.storage.from(bucket).remove(mine.slice(i, i + 500).map((f) => f.name));
    if (error) { console.error("account: photos were not deleted", error.name); return "failed"; }
  }
  const { error } = await server.auth.admin.deleteUser(db.userId);
  if (error) { console.error("account: not deleted", error.code); return "failed"; }
  await (await getAuth())?.signOut({ scope: "local" });
  // Signing out needs an account to talk to. If that failed, the cookies still have to go.
  const store = await cookies();
  store.getAll().filter(({ name }) => name.startsWith("sb-") || name === EMAIL_COOKIE).forEach(({ name }) => store.delete(name));
  return "done";
}
