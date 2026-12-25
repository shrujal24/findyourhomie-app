import { WORK_CHIP, type HabitId, type Habits } from "./habits";
import type { LanguageId } from "./languages";
import type { LifestyleId } from "./lifestyle";
import type { DealBreaker } from "./onboarding/questions";
import { kmBetween, spotOf, type AreaId } from "./places";

/** What two people are compared on. null, or a missing habit, means we don't know. */
export type Living = { areas: AreaId[] | null; budget: [number, number] | null; food: LifestyleId[] | null; languages: LanguageId[] | null; habits: Habits };

/** Their answers as stickers, food first and languages last. Nothing is guessed: only what an answer plainly says. */
export function traitsOf({ food, languages, habits }: Living): LifestyleId[] {
  const { work, bedtime, tidiness, guests, smoking, pets } = habits;
  const traits: (LifestyleId | false | undefined)[] = [
    ...(food ?? []),
    tidiness === "super" ? "tidy" : tidiness === "relaxed" && "relaxed",
    bedtime === "early" ? "early" : bedtime === "late" && "night",
    (smoking === "neither" || smoking === "drink") && "smokefree",
    (pets === "have" || pets === "happy") && "pets",
    guests === "hosting" && "social",
    work && WORK_CHIP[work],
    // English is so common that it says little, so it goes last.
    ...[...(languages ?? [])].sort((a, b) => Number(a === "english") - Number(b === "english")),
  ];
  return traits.filter((t): t is LifestyleId => Boolean(t));
}

const share = <T,>(a: T[], b: T[]) => a.some((x) => b.includes(x));
const MEATLESS: LifestyleId[] = ["veg", "eggetarian", "jain", "vegan"];

/**
 * Whether someone clashes with a must-have. Only an answer they gave can clash: not having answered never does.
 * "samegender" is missing on purpose. The database applies it, because it counts both ways and only the database knows other people's deal-breakers.
 */
const CLASHES: Record<Exclude<DealBreaker, "samegender">, (them: Living, me: Living) => boolean> = {
  smokefree: ({ habits: { smoking } }) => smoking === "smoke" || smoking === "both",
  nopets: ({ habits: { pets } }) => pets === "have",
  vegkitchen: ({ food }) => Boolean(food?.length) && !share(food!, MEATLESS),
  quiet: ({ habits: { guests } }) => guests === "often" || guests === "hosting",
  tidy: ({ habits: { tidiness } }) => tidiness === "relaxed",
  fewguests: ({ habits: { guests } }) => guests === "often" || guests === "hosting",
  language: (them, me) => Boolean(them.languages?.length && me.languages?.length) && !share(them.languages!, me.languages!),
};
/** For a shared home. `mine` is my own gender. */
export const homeClashes = (picks: DealBreaker[], home: Living, genders: string[], me: Living, mine: string | null) =>
  clashes(picks, home, me) || (picks.includes("samegender") && Boolean(mine) && mine !== "unsaid" && genders.some((g) => g !== mine));
export const clashes = (picks: DealBreaker[], them: Living, me: Living) => picks.some((id) => id !== "samegender" && CLASHES[id](them, me));

/** How close two answers on a scale are: 1 for the same, 0 for opposite ends. An answer off the scale is halfway. */
const near = (scale: string[]) => (a: string, b: string) => (a === b ? 1 : scale.includes(a) && scale.includes(b) ? 1 - Math.abs(scale.indexOf(a) - scale.indexOf(b)) / (scale.length - 1) : 0.5);
const HABIT_FIT: Record<HabitId, (a: string, b: string) => number> = {
  bedtime: near(["early", "midnight", "late"]),
  tidiness: near(["super", "enough", "relaxed"]),
  guests: near(["rarely", "sometimes", "often", "hosting"]),
  work: (a, b) => (a === b ? 1 : 0.5), // Different hours can suit people too.
  smoking: (a, b) => { const smokes = (v: string) => v === "smoke" || v === "both", drinks = (v: string) => v === "drink" || v === "both"; return 1 - (smokes(a) !== smokes(b) ? 0.7 : 0) - (drinks(a) !== drinks(b) ? 0.3 : 0); },
  pets: (a, b) => (a === b || !(a === "none" || b === "none") ? 1 : a === "have" || b === "have" ? 0 : 0.5),
};
/** Food, tidiness and sleep cause the most friction at home, so they count the most. */
const WEIGHT: Record<HabitId | "food" | "languages" | "budget" | "areas", number> = { food: 3, tidiness: 3, bedtime: 2, languages: 2, smoking: 2, guests: 2, budget: 2, areas: 2, pets: 1, work: 1 };
/** Fewer shared answers than this, and a percentage would say more than we know. */
const ENOUGH = 4;

/** How well two people fit, 0 to 100, over what both have answered. null when that isn't enough to say. */
export function matchScore(a: Living, b: Living): number | null {
  const fits: [keyof typeof WEIGHT, number][] = [];
  if (a.food?.length && b.food?.length) fits.push(["food", share(a.food, b.food) ? 1 : share(a.food, MEATLESS) && share(b.food, MEATLESS) ? 0.6 : 0.2]);
  if (a.languages?.length && b.languages?.length) {
    const both = a.languages.filter((id) => b.languages!.includes(id));
    fits.push(["languages", both.some((id) => id !== "english") ? 1 : both.length ? 0.6 : 0]);
  }
  if (a.budget && b.budget) fits.push(["budget", a.budget[0] <= b.budget[1] && b.budget[0] <= a.budget[1] ? 1 : 0.2]);
  if (a.areas?.length && b.areas?.length) {
    const km = Math.min(...a.areas.flatMap((x) => b.areas!.map((y) => (x === y ? 0 : kmBetween(spotOf(x), spotOf(y))))));
    fits.push(["areas", km === 0 ? 1 : km <= 25 ? 0.6 : 0]);
  }
  for (const id of Object.keys(HABIT_FIT) as HabitId[]) {
    const mine = a.habits[id], theirs = b.habits[id];
    if (mine && theirs) fits.push([id, HABIT_FIT[id](mine, theirs)]);
  }
  if (fits.length < ENOUGH) return null;
  const total = fits.reduce((sum, [id]) => sum + WEIGHT[id], 0);
  return Math.round((fits.reduce((sum, [id, fit]) => sum + WEIGHT[id] * fit, 0) / total) * 100);
}
