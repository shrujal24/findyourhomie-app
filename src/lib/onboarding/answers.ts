import "server-only";
import { getDb } from "@/lib/db";
import { FOOD } from "@/lib/lifestyle";
import { isGender, isIntent, isOccupation, type Answers, type SaveProblem } from "./questions";

/** What someone has already answered. A failed read is reported, never passed off as "no answers yet". */
export async function loadAnswers(): Promise<{ userId: string; answers: Answers } | { problem: Exclude<SaveProblem, "offline"> }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const { data, error } = await db.from("profiles").select("intent, name, born, gender, occupation, workplace, food").eq("user_id", db.userId).maybeSingle();
  if (error) {
    // The kind of error only, never the answers.
    console.error("onboarding: answers were not loaded", error.code);
    return { problem: "unavailable" };
  }
  const food: unknown = data?.food;
  return {
    userId: db.userId,
    answers: {
      intent: isIntent(data?.intent) ? data.intent : null,
      name: data?.name ?? null,
      born: data?.born ?? null,
      gender: isGender(data?.gender) ? data.gender : null,
      occupation: isOccupation(data?.occupation) ? data.occupation : null,
      workplace: data?.workplace ?? null,
      food: Array.isArray(food) ? FOOD.filter((id) => food.includes(id)) : null,
    },
  };
}
