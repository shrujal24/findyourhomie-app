"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { bornProblem, isFood, isGender, isIntents, isOccupation, NAME_MAX, tidy, WORKPLACE_MAX, type Answers, type SaveResult } from "./questions";

// Server Actions can be called with anything, so each one checks its answer before saving it.

type Row = Omit<Partial<Answers>, "photo"> & { photo?: string | null; photo_hue?: number | null };

/** Changes only the answers it is given, and creates the row the first time. */
async function save(answers: Row): Promise<SaveResult> {
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const { error } = await db.from("profiles").upsert({ user_id: db.userId, ...answers }, { onConflict: "user_id" });
  if (!error) {
    revalidatePath("/me"); // It shows these answers.
    return { ok: true };
  }
  console.error("onboarding: an answer was not saved", error.code);
  return { ok: false, problem: "unavailable" };
}

export async function saveIntents(intents: unknown): Promise<SaveResult> {
  return isIntents(intents) ? save({ intents }) : { ok: false, problem: "unavailable" };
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

const PHOTO_MAX = 1_000_000;

/** Adds or replaces the one profile photo. The old file goes only once the new one is saved. */
export async function savePhoto(form: FormData): Promise<SaveResult> {
  const file = form.get("photo"), hue = form.get("hue") === "" ? null : Number(form.get("hue"));
  const failed: SaveResult = { ok: false, problem: "unavailable" };
  if (!(file instanceof Blob) || file.size > PHOTO_MAX || (hue !== null && !(Number.isInteger(hue) && hue >= 0 && hue < 360))) return failed;
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Every JPEG starts with these three bytes, whatever the browser called the file.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return failed;

  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const path = `${db.userId}/${randomUUID()}.jpg`;
  const { data: before } = await db.from("profiles").select("photo").eq("user_id", db.userId).maybeSingle();
  const { error } = await db.photos.upload(path, bytes, { contentType: "image/jpeg" });
  if (error) {
    console.error("photo: not stored", error.name);
    return failed;
  }
  const result = await save({ photo: path, photo_hue: hue });
  const spare = result.ok ? before?.photo : path;
  if (spare) await clearFile(spare);
  return result;
}

export async function removePhoto(): Promise<SaveResult> {
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const { data, error } = await db.from("profiles").select("photo").eq("user_id", db.userId).maybeSingle();
  if (error) return { ok: false, problem: "unavailable" };
  const result = await save({ photo: null, photo_hue: null });
  if (result.ok && data?.photo) await clearFile(data.photo);
  return result;
}

/** A leftover file is private and harmless, so failing to delete one never spoils a save. */
async function clearFile(path: string) {
  const db = await getDb();
  if ("problem" in db) return;
  const { error } = await db.photos.remove([path]);
  if (error) console.error("photo: an old file was not deleted", error.name);
}
