import "server-only";
import { HOME, ONBOARDING } from "@/lib/auth/config";
import { getDb } from "@/lib/db";

/** Someone is waiting on a blank step here, so one quick try and no repeats. */
const WAIT_MS = 3000;

/**
 * Where to go right after signing in: onboarding for a new account, or one left before the first question was
 * answered, which has no Skip. Google uses one button for new and returning people, so the answer is the only
 * way to tell them apart. If it can't be read, people still get into the app.
 */
export async function firstStop() {
  try {
    const db = await getDb();
    if ("problem" in db) return HOME;
    const { data, error } = await db.from("profiles").select("intents").eq("user_id", db.userId).retry(false).abortSignal(AbortSignal.timeout(WAIT_MS)).maybeSingle();
    if (!error) return data?.intents ? HOME : ONBOARDING;
    console.error("onboarding: could not tell if this account is new", error.code);
  } catch (error) {
    console.error("onboarding: could not tell if this account is new", error instanceof Error ? error.name : "");
  }
  return HOME;
}
