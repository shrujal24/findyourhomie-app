"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { getDb, type Db } from "@/lib/db";
import { isLanguages } from "@/lib/languages";
import { areaOf } from "@/lib/places";
import { isBudget, rentProblem } from "./amounts";
import { bornProblem, COMMUTE_MAX, dayProblem, isAreas, isDealBreakers, isFood, isGender, isHabit, isHabitId, isIntents, isOccupation, isStatus, isStay, isWhen, NAME_MAX, PHOTO_COUNT, photoSrc, PROMPT_MAX, promptProblem, PROMPTS, ROOM_AREA_MAX, tidy, today, WORKPLACE_MAX, type PhotosResult, type SaveResult } from "./questions";

// Server Actions can be called with anything, so each one checks its answer before saving it.

/** Columns of the profiles table. The database checks the values again. */
type Row = Record<string, string | number | string[] | null>;

/** Changes only the answers it is given, and creates the row the first time. */
async function save(answers: Row): Promise<SaveResult> {
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const { error } = await db.from("profiles").upsert({ user_id: db.userId, ...answers }, { onConflict: "user_id" });
  if (!error) {
    // These show the answers, or are ranked by them.
    revalidatePath("/me");
    revalidatePath("/homies");
    revalidatePath("/rooms");
    revalidatePath("/me/profile");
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
export async function saveWhere(areas: unknown, commute: unknown): Promise<SaveResult> {
  return isAreas(areas) ? save({ areas, commute: tidy(commute, COMMUTE_MAX) || null }) : { ok: false, problem: "unavailable" };
}
export async function saveWhen(of: unknown, when: unknown, date: unknown, stay: unknown): Promise<SaveResult> {
  // Our server may already be on tomorrow, so yesterday passes here. The phone checks its own today.
  if (!isWhen(when) || !isStay(stay) || (when === "date" && dayProblem(date, today(new Date(Date.now() - 86_400_000))))) return { ok: false, problem: "unavailable" };
  const day = when === "date" ? (date as string) : null;
  return of === "room-when" ? save({ room_when: when, room_date: day, room_stay: stay }) : save({ move_when: when, move_date: day, stay });
}
export async function saveBudget(budget: unknown): Promise<SaveResult> {
  return isBudget(budget) ? save({ budget_min: budget[0], budget_max: budget[1] }) : { ok: false, problem: "unavailable" };
}
export async function saveRoomWhere(city: unknown, area: unknown): Promise<SaveResult> {
  return typeof city === "string" && areaOf(city) ? save({ room_city: city, room_area: tidy(area, ROOM_AREA_MAX) || null }) : { ok: false, problem: "unavailable" };
}
export async function saveRent(rent: unknown): Promise<SaveResult> {
  return rentProblem(rent) ? { ok: false, problem: "unavailable" } : save({ rent: rent as number });
}
export async function saveFood(food: unknown): Promise<SaveResult> {
  return isFood(food) ? save({ food }) : { ok: false, problem: "unavailable" };
}

const PHOTO_MAX = 1_000_000;
const FAILED = { ok: false, problem: "unavailable" } as const;
const isHue = (value: unknown): value is number | null => value === null || (Number.isInteger(value) && (value as number) >= 0 && (value as number) < 360);

/** Someone's photos as they are stored now, the main one first. */
async function readPhotos(db: Db) {
  const { data, error } = await db.from("profiles").select("photo, more_photos").eq("user_id", db.userId).retry(false).maybeSingle();
  return error ? null : ([data?.photo, ...(data?.more_photos ?? [])].filter(Boolean) as string[]);
}
/** `hue` is the main photo's colour. Leave it out when the main photo stays the same. */
async function savePhotos(paths: string[], hue?: number | null): Promise<PhotosResult> {
  const result = await save({ photo: paths[0] ?? null, more_photos: paths.slice(1), ...(hue !== undefined && { photo_hue: paths.length ? hue : null }) });
  return result.ok ? { ok: true, photos: paths.map(photoSrc) } : result;
}

/** Adds one photo at the end. The first one becomes the main photo. */
export async function addPhoto(form: FormData): Promise<PhotosResult> {
  const file = form.get("photo"), hue = form.get("hue") === "" ? null : Number(form.get("hue"));
  if (!(file instanceof Blob) || file.size > PHOTO_MAX || !isHue(hue)) return FAILED;
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Every JPEG starts with these three bytes, whatever the browser called the file.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return FAILED;

  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const before = await readPhotos(db);
  if (!before || before.length >= PHOTO_COUNT) return FAILED;
  const path = `${db.userId}/${randomUUID()}.jpg`;
  const { error } = await db.photos.upload(path, bytes, { contentType: "image/jpeg" });
  if (error) {
    console.error("photo: not stored", error.name);
    return FAILED;
  }
  const result = await savePhotos([...before, path], before.length ? undefined : hue);
  if (!result.ok) await clearFile(path);
  return result;
}
/** Takes one photo away. `hue` is the colour of the one that is main after that. */
export async function removePhoto(id: unknown, hue: unknown): Promise<PhotosResult> {
  if (!isHue(hue)) return FAILED;
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const before = await readPhotos(db);
  if (!before) return FAILED;
  const path = before.find((p) => p === `${db.userId}/${id}`);
  // Already gone, perhaps on another device.
  if (!path) return { ok: true, photos: before.map(photoSrc) };
  const result = await savePhotos(before.filter((p) => p !== path), path === before[0] ? hue : undefined);
  if (result.ok) await clearFile(path);
  return result;
}
export async function setMainPhoto(id: unknown, hue: unknown): Promise<PhotosResult> {
  if (!isHue(hue)) return FAILED;
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem! };
  const before = await readPhotos(db), path = before?.find((p) => p === `${db.userId}/${id}`);
  return before && path ? savePhotos([path, ...before.filter((p) => p !== path)], hue) : FAILED;
}

async function clearFile(path: string) {
  const db = await getDb();
  if ("problem" in db) return;
  const { error } = await db.photos.remove([path]);
  if (error) console.error("photo: an old file was not deleted", error.name);
}
export async function saveLanguages(languages: unknown): Promise<SaveResult> {
  return isLanguages(languages) ? save({ languages }) : { ok: false, problem: "unavailable" };
}
export async function saveHabit(habit: unknown, answer: unknown): Promise<SaveResult> {
  return isHabitId(habit) && isHabit(habit, answer) ? save({ [habit === "work" ? "work_from" : habit]: answer }) : { ok: false, problem: "unavailable" };
}
export async function saveDealBreakers(picks: unknown): Promise<SaveResult> {
  return isDealBreakers(picks) ? save({ deal_breakers: picks }) : FAILED;
}
export async function saveStatus(status: unknown): Promise<SaveResult> {
  return isStatus(status) ? save({ looking_status: status }) : FAILED;
}
export async function saveAboutMe(prompts: unknown): Promise<SaveResult> {
  const given = (prompts ?? {}) as Record<string, unknown>;
  const row = Object.fromEntries(PROMPTS.map(({ id }) => [`about_${id}`, tidy(given[id], PROMPT_MAX) || null]));
  return Object.values(row).some((text) => promptProblem(text)) ? FAILED : save(row);
}
