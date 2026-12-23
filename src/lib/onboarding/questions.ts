import { FOOD, type LifestyleId } from "@/lib/lifestyle";

/** Shared by the browser and the server, so both agree on what an answer can be. */
export const INTENT_IDS = ["need", "have", "together"] as const;
export type Intent = (typeof INTENT_IDS)[number];

export const GENDER_IDS = ["woman", "man", "nonbinary", "unsaid"] as const;
export type Gender = (typeof GENDER_IDS)[number];
export const OCCUPATION_IDS = ["student", "working", "both", "looking"] as const;
export type Occupation = (typeof OCCUPATION_IDS)[number];

/** null means not answered yet. An empty list is an answer: nothing here fits. */
export type Answers = {
  intent: Intent | null;
  name: string | null;
  /** Date of birth, as 2002-05-14. Only ever shown to other people as an age. */
  born: string | null;
  gender: Gender | null;
  occupation: Occupation | null;
  workplace: string | null;
  food: LifestyleId[] | null;
};

export const isIntent = (value: unknown): value is Intent => INTENT_IDS.includes(value as Intent);
export const isFood = (value: unknown): value is LifestyleId[] => Array.isArray(value) && value.length <= FOOD.length && new Set(value).size === value.length && value.every((id) => FOOD.includes(id));

export const isGender = (value: unknown): value is Gender => GENDER_IDS.includes(value as Gender);
export const isOccupation = (value: unknown): value is Occupation => OCCUPATION_IDS.includes(value as Occupation);

export const NAME_MAX = 40;
export const WORKPLACE_MAX = 80;
/** Text as it is saved: no stray spaces, and never longer than it can be. */
export const tidy = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max).trim() : "");

const ADULT = 18;
/** The latest date of birth we accept: today, 18 years ago. */
export function latestBirthday(today = new Date()) {
  return new Date(Date.UTC(today.getUTCFullYear() - ADULT, today.getUTCMonth(), today.getUTCDate())).toISOString().slice(0, 10);
}
/** What is wrong with a date of birth, or nothing. */
export function bornProblem(value: unknown) {
  if (!value) return "Add your date of birth.";
  const real = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00Z`).toJSON()?.startsWith(value);
  if (!real || value < "1900-01-01" || value > new Date().toISOString()) return "Check the date, especially the year.";
  if (value > latestBirthday()) return `You need to be ${ADULT} or older to use findyourhomie.`;
}

export const SAVE_PROBLEMS = {
  offline: "You're offline. Check your connection and try again.",
  unavailable: "We couldn't save that. Your answers are still here, so please try again.",
  signed_out: "You've been signed out.",
  not_ready: "Accounts aren't open yet.",
} as const;
export type SaveProblem = keyof typeof SAVE_PROBLEMS;
export type SaveResult = { ok: true } | { ok: false; problem: SaveProblem };
