import type { LifestyleId } from "./lifestyle";

/**
 * How someone lives day to day. One answer each, from the lifestyle quiz in onboarding, and the same answers
 * are the filters. No answer means we don't know: never treat it as a no.
 * `label` is for lists of answers. `homie` and `home` are the filter headings, which must read as being about
 * the other people, not the person searching.
 */
export const HABITS = [
  { id: "work", label: "Work or study", homie: "Where your homie works or studies", home: "Where your housemates work or study", options: [{ id: "out", label: "Mostly out" }, { id: "mix", label: "A mix" }, { id: "home", label: "Mostly home" }] },
  { id: "bedtime", label: "Bedtime", homie: "Your homie's bedtime", home: "Your housemates' bedtime", options: [{ id: "early", label: "Early" }, { id: "midnight", label: "Around midnight" }, { id: "late", label: "Late" }, { id: "varies", label: "It changes" }] },
  { id: "tidiness", label: "Tidiness", homie: "How tidy your homie is", home: "How tidy your housemates are", options: [{ id: "super", label: "Super tidy" }, { id: "enough", label: "Tidy enough" }, { id: "relaxed", label: "Relaxed" }] },
  { id: "guests", label: "Guests and parties", homie: "How often your homie has guests or parties", home: "How often your housemates have guests or parties", options: [{ id: "rarely", label: "Rarely" }, { id: "sometimes", label: "Sometimes" }, { id: "often", label: "Often" }, { id: "hosting", label: "Love hosting" }] },
  { id: "smoking", label: "Smoking and drinking", homie: "Whether your homie smokes or drinks", home: "Whether your housemates smoke or drink", options: [{ id: "neither", label: "Neither" }, { id: "smoke", label: "Smoke" }, { id: "drink", label: "Drink" }, { id: "both", label: "Both" }] },
  { id: "pets", label: "Pets", homie: "How your homie feels about pets", home: "How your housemates feel about pets", options: [{ id: "have", label: "Have a pet" }, { id: "happy", label: "Happy with pets" }, { id: "none", label: "Prefer no pets" }] },
] as const;

type Habit = (typeof HABITS)[number];
export type HabitId = Habit["id"];
/** One person's answers. */
export type Habits = { [H in Habit as H["id"]]?: H["options"][number]["id"] };
/** The answers a filter accepts. None picked means anything goes. */
export type HabitFilter = Partial<Record<HabitId, string[]>>;

/** Work shows as a sticker on profiles, like the other lifestyle traits. */
export const WORK_CHIP: Record<NonNullable<Habits["work"]>, LifestyleId> = { home: "wfh", out: "out", mix: "mix" };

/** Answers a sticker already gives in full, so a list beside that sticker can leave them out. */
export const SAID_BY_CHIP: Partial<Record<HabitId, Record<string, LifestyleId>>> = {
  work: WORK_CHIP, bedtime: { early: "early", late: "night" }, tidiness: { super: "tidy", relaxed: "relaxed" }, guests: { hosting: "social" }, pets: { happy: "pets" },
};

/** Whether everyone here fits. `unknownFits` names one habit where a missing answer is let through. */
export function fitsHabits(people: Habits[], wanted: HabitFilter, unknownFits?: HabitId) {
  return HABITS.every(({ id }) => {
    const picks = wanted[id];
    if (!picks?.length) return true;
    return people.every((p) => { const answer = p[id]; return answer ? picks.includes(answer) : unknownFits === id; });
  });
}

export const countHabits = (f: HabitFilter) => HABITS.reduce((n, { id }) => n + (f[id]?.length ?? 0), 0);
