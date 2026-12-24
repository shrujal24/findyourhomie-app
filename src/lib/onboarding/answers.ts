import "server-only";
import { getDb } from "@/lib/db";
import { FOOD } from "@/lib/lifestyle";
import { isGender, isIntents, isOccupation, NAME_MAX, tidy, type Answers, type SaveProblem } from "./questions";

/** The first name on their Google account, to save typing it. Email accounts have none. Only ever a suggestion. */
function googleName(account: unknown) {
  const { given_name, full_name, name } = (account ?? {}) as Record<string, unknown>;
  return tidy(given_name, NAME_MAX) || tidy(full_name ?? name, NAME_MAX).split(" ")[0];
}

/** What someone has already answered. A failed read is reported, never passed off as "no answers yet". */
export async function loadAnswers(): Promise<{ userId: string; answers: Answers; suggestedName: string } | { problem: Exclude<SaveProblem, "offline"> }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const { data, error } = await db.from("profiles").select("intents, name, born, gender, occupation, workplace, food, photo").eq("user_id", db.userId).maybeSingle();
  if (error) {
    // The kind of error only, never the answers.
    console.error("onboarding: answers were not loaded", error.code);
    return { problem: "unavailable" };
  }
  const food: unknown = data?.food;
  return {
    userId: db.userId,
    suggestedName: googleName(db.claims.user_metadata),
    answers: {
      intents: isIntents(data?.intents) ? data.intents : null,
      name: data?.name ?? null,
      born: data?.born ?? null,
      gender: isGender(data?.gender) ? data.gender : null,
      occupation: isOccupation(data?.occupation) ? data.occupation : null,
      workplace: data?.workplace ?? null,
      food: Array.isArray(food) ? FOOD.filter((id) => food.includes(id)) : null,
      photo: data?.photo ? `/my-photo?v=${data.photo.split("/")[1]}` : null,
    },
  };
}
