import "server-only";
import { cookies } from "next/headers";
import { HOME } from "@/lib/auth/config";
import { LINK_COOKIE, sharedLink } from "@/lib/auth/cookies";
import { getDb } from "@/lib/db";
import { stillNeeded } from "./steps";

/** Someone is waiting on a blank step here, so one quick try and no repeats. */
const WAIT_MS = 3000;

/**
 * Where to go right after signing in: the first question we can't do without, for a new account or one left half
 * way, and otherwise the app. Google uses one button for new and returning people, so the answer is the only
 * way to tell them apart. If it can't be read, people still get into the app.
 */
export async function firstStop() {
  const stop = await newOrHome();
  if (stop !== HOME) return stop;
  // They came for a shared room or story. A new account sees it after onboarding instead.
  const store = await cookies(), link = sharedLink(store.get(LINK_COOKIE)?.value);
  if (link) store.delete(LINK_COOKIE);
  return link ?? HOME;
}

async function newOrHome() {
  try {
    const db = await getDb();
    if ("problem" in db) return HOME;
    const { data, error } = await db.from("profiles").select("intents, name, born, areas").eq("user_id", db.userId).retry(false).abortSignal(AbortSignal.timeout(WAIT_MS)).maybeSingle();
    if (!error) return stillNeeded(data ?? { intents: null, name: null, born: null, areas: null }) ?? HOME;
    console.error("onboarding: could not tell if this account is new", error.code);
  } catch (error) {
    console.error("onboarding: could not tell if this account is new", error instanceof Error ? error.name : "");
  }
  return HOME;
}
