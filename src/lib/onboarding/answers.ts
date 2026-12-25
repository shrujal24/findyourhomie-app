import "server-only";
import { getDb, type Db } from "@/lib/db";
import { FOOD } from "@/lib/lifestyle";
import type { HabitId } from "@/lib/habits";
import { readLanguages } from "@/lib/languages";
import { areaOf } from "@/lib/places";
import { isBudget } from "./amounts";
import { isDealBreakers, isGender, isHabit, isIntents, isOccupation, isStatus, isStay, isWhen, NAME_MAX, photoSrc, tidy, type Answers, type Moving, type SaveProblem } from "./questions";

/** The first name on their Google account, to save typing it. Email accounts have none. Only ever a suggestion. */
function googleName(account: unknown) {
  const { given_name, full_name, name } = (account ?? {}) as Record<string, unknown>;
  return tidy(given_name, NAME_MAX) || tidy(full_name ?? name, NAME_MAX).split(" ")[0];
}

const moving = (when: unknown, date: unknown, stay: unknown): Moving | null => (isWhen(when) ? { when, date: typeof date === "string" ? date : "", stay: isStay(stay) ? stay : null } : null);

/**
 * What someone has already answered. A failed read is reported, never passed off as "no answers yet".
 * With `given`, a page is reading other things too, so it fails at once and offers Try again.
 */
export async function loadAnswers(given?: Db): Promise<{ userId: string; answers: Answers; suggestedName: string } | { problem: Exclude<SaveProblem, "offline"> }> {
  const db = given ?? (await getDb());
  if ("problem" in db) return { problem: db.problem! };
  const { data, error } = await db.from("profiles").select("intents, name, born, gender, occupation, workplace, areas, commute, move_when, move_date, stay, budget_min, budget_max, room_city, room_area, room_when, room_date, room_stay, rent, food, languages, bedtime, tidiness, guests, smoking, pets, work_from, deal_breakers, photo, more_photos, about_sunday, about_roommate, about_meal, looking_status").eq("user_id", db.userId).retry(!given).maybeSingle();
  if (error) {
    // The kind of error only, never the answers.
    console.error("onboarding: answers were not loaded", error.code);
    return { problem: "unavailable" };
  }
  const food: unknown = data?.food;
  const areas = Array.isArray(data?.areas) ? data.areas.flatMap((id: string) => areaOf(id)?.id ?? []) : [];
  const languages = readLanguages(data?.languages);
  const habit = (id: HabitId, value: unknown) => (isHabit(id, value) ? value : null);
  const budget = [data?.budget_min, data?.budget_max];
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
      areas: areas.length ? areas : null,
      commute: data?.commute ?? null,
      moving: moving(data?.move_when, data?.move_date, data?.stay),
      budget: isBudget(budget) ? budget : null,
      roomCity: areaOf(data?.room_city)?.id ?? null,
      roomArea: data?.room_area ?? null,
      roomMoving: moving(data?.room_when, data?.room_date, data?.room_stay),
      rent: data?.rent ?? null,
      food: Array.isArray(food) ? FOOD.filter((id) => food.includes(id)) : null,
      languages: languages.length ? languages : null,
      bedtime: habit("bedtime", data?.bedtime),
      tidiness: habit("tidiness", data?.tidiness),
      guests: habit("guests", data?.guests),
      smoking: habit("smoking", data?.smoking),
      pets: habit("pets", data?.pets),
      work: habit("work", data?.work_from),
      status: isStatus(data?.looking_status) ? data.looking_status : "looking",
      dealBreakers: isDealBreakers(data?.deal_breakers) ? data.deal_breakers : null,
      photos: ([data?.photo, ...(data?.more_photos ?? [])].filter(Boolean) as string[]).map(photoSrc),
      prompts: data?.about_sunday || data?.about_roommate || data?.about_meal ? { sunday: data.about_sunday, roommate: data.about_roommate, meal: data.about_meal } : null,
    },
  };
}
