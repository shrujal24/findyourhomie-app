"use server";

import { getDb } from "@/lib/db";
import { bornProblem, isFood, isGender, isIntent, isOccupation, NAME_MAX, tidy, WORKPLACE_MAX, type Answers, type SaveResult } from "./questions";

// Server Actions can be called with anything, so each one checks its answer before saving it.

/** Changes only the answers it is given, and creates the row the first time. */
async function save(answers: Partial<Answers>): Promise<SaveResult> {
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const { error } = await db.from("profiles").upsert({ user_id: db.userId, ...answers }, { onConflict: "user_id" });
  if (!error) return { ok: true };
  console.error("onboarding: an answer was not saved", error.code);
  return { ok: false, problem: "unavailable" };
}

export async function saveIntent(intent: unknown): Promise<SaveResult> {
  return isIntent(intent) ? save({ intent }) : { ok: false, problem: "unavailable" };
}
export async function saveAbout(name: unknown, born: unknown, gender: unknown): Promise<SaveResult> {
  const called = tidy(name, NAME_MAX);
  return called && !bornProblem(born) && isGender(gender) ? save({ name: called, born: born as string, gender }) : { ok: false, problem: "unavailable" };
}
export async function saveWork(occupation: unknown, workplace: unknown): Promise<SaveResult> {
  return isOccupation(occupation) ? save({ occupation, workplace: tidy(workplace, WORKPLACE_MAX) || null }) : { ok: false, problem: "unavailable" };
}
export async function saveFood(food: unknown): Promise<SaveResult> {
  return isFood(food) ? save({ food }) : { ok: false, problem: "unavailable" };
}
