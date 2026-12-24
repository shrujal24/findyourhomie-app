import { HABITS, type HabitId } from "@/lib/habits";
import type { LanguageId } from "@/lib/languages";
import { FOOD, type LifestyleId } from "@/lib/lifestyle";
import { areaOf, type AreaId } from "@/lib/places";

/** Shared by the browser and the server, so both agree on what an answer can be. */
export const INTENT_IDS = ["need", "have", "together"] as const;
export type Intent = (typeof INTENT_IDS)[number];

export const GENDER_IDS = ["woman", "man", "nonbinary", "unsaid"] as const;
export type Gender = (typeof GENDER_IDS)[number];
export const OCCUPATION_IDS = ["student", "working", "both", "looking"] as const;
export type Occupation = (typeof OCCUPATION_IDS)[number];

export const WHEN_IDS = ["soon", "date", "flexible"] as const;
export type When = (typeof WHEN_IDS)[number];
export const STAY_IDS = ["short", "medium", "long", "unsure"] as const;
export type Stay = (typeof STAY_IDS)[number];
/** When and for how long. `date` only counts with "Pick a date". */
export type Moving = { when: When | null; date: string; stay: Stay | null };

/** null means not answered yet. An empty list is an answer: nothing here fits. */
export type Answers = Record<HabitId, string | null> & {
  /** Always at least one once answered: someone can need a room and be open to teaming up. */
  intents: Intent[] | null;
  name: string | null;
  /** Date of birth, as 2002-05-14. Only ever shown to other people as an age. */
  born: string | null;
  gender: Gender | null;
  occupation: Occupation | null;
  workplace: string | null;
  /** Looking for a place: where, when and for how much. */
  areas: AreaId[] | null;
  commute: string | null;
  moving: Moving | null;
  budget: [number, number] | null;
  /** Has a room. These will start their listing off. */
  roomCity: AreaId | null;
  roomArea: string | null;
  roomMoving: Moving | null;
  rent: number | null;
  food: LifestyleId[] | null;
  languages: LanguageId[] | null;
  /** The address of their photo. */
  photo: string | null;
};

/** A list where everything is a known answer and nothing is repeated. */
const allFrom = <T extends string>(known: readonly T[], value: unknown): value is T[] => Array.isArray(value) && value.length <= known.length && new Set(value).size === value.length && value.every((id) => known.includes(id));
export const isIntents = (value: unknown): value is Intent[] => allFrom(INTENT_IDS, value) && value.length > 0;
export const isFood = (value: unknown): value is LifestyleId[] => allFrom(FOOD, value);

export const isHabitId = (value: unknown): value is HabitId => HABITS.some((h) => h.id === value);
export const isHabit = (id: HabitId, value: unknown): value is string => HABITS.find((h) => h.id === id)!.options.some((o) => o.id === value);

export const isGender = (value: unknown): value is Gender => GENDER_IDS.includes(value as Gender);
export const isOccupation = (value: unknown): value is Occupation => OCCUPATION_IDS.includes(value as Occupation);

export const AREA_MAX = 10;
export const isAreas = (value: unknown): value is AreaId[] => Array.isArray(value) && value.length > 0 && value.length <= AREA_MAX && new Set(value).size === value.length && value.every((id) => typeof id === "string" && areaOf(id));
export const isWhen = (value: unknown): value is When => WHEN_IDS.includes(value as When);
export const isStay = (value: unknown): value is Stay => STAY_IDS.includes(value as Stay);

export const COMMUTE_MAX = 80;
export const ROOM_AREA_MAX = 60;
export const NAME_MAX = 40;
export const WORKPLACE_MAX = 80;
/** Text as it is saved: no stray spaces, and never longer than it can be. */
export const tidy = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max).trim() : "");

const ADULT = 18;
/** The latest date of birth we accept: today, 18 years ago. */
export function latestBirthday(today = new Date()) {
  return new Date(Date.UTC(today.getUTCFullYear() - ADULT, today.getUTCMonth(), today.getUTCDate())).toISOString().slice(0, 10);
}
const realDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Boolean(new Date(`${value}T00:00:00Z`).toJSON()?.startsWith(value));

/** Today where this runs: on the person's phone, or on our server, which keeps UTC. */
export function today(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}
/** What is wrong with a moving date. `from` is the earliest one allowed. */
export function dayProblem(value: unknown, from = today()) {
  if (!value) return "Pick a date.";
  if (!realDay(value)) return "Check the date, especially the year.";
  if (value < from) return "Pick today or later.";
  if (Number(value.slice(0, 4)) > Number(from.slice(0, 4)) + 2) return "Pick a date in the next two years.";
}

/** What is wrong with a date of birth, or nothing. */
export function bornProblem(value: unknown) {
  if (!value) return "Add your date of birth.";
  if (!realDay(value) || value < "1900-01-01" || value > new Date().toISOString()) return "Check the date, especially the year.";
  if (value > latestBirthday()) return `You need to be ${ADULT} or older to use findyourhomie.`;
}

/** How old someone is today. */
export function ageOn(born: string, today = new Date()) {
  const [year, month, day] = born.split("-").map(Number);
  const early = today.getUTCMonth() + 1 < month || (today.getUTCMonth() + 1 === month && today.getUTCDate() < day);
  return today.getUTCFullYear() - year - (early ? 1 : 0);
}

export const SAVE_PROBLEMS = {
  offline: "You're offline. Check your connection and try again.",
  unavailable: "We couldn't save that. Your answers are still here, so please try again.",
  signed_out: "You've been signed out.",
  not_ready: "Accounts aren't open yet.",
} as const;
export type SaveProblem = keyof typeof SAVE_PROBLEMS;
export type SaveResult = { ok: true } | { ok: false; problem: SaveProblem };
