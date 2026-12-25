"use server";

import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { getAuth } from "./auth/client";
import { authConfig } from "./auth/config";
import { EMAIL_COOKIE } from "./auth/cookies";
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
