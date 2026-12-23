import { FOOD, type LifestyleId } from "@/lib/lifestyle";

/** Shared by the browser and the server, so both agree on what an answer can be. */
export const INTENT_IDS = ["need", "have", "together"] as const;
export type Intent = (typeof INTENT_IDS)[number];

/** null means not answered yet. An empty list is an answer: nothing here fits. */
export type Answers = { intent: Intent | null; food: LifestyleId[] | null };

export const isIntent = (value: unknown): value is Intent => INTENT_IDS.includes(value as Intent);
export const isFood = (value: unknown): value is LifestyleId[] => Array.isArray(value) && value.length <= FOOD.length && new Set(value).size === value.length && value.every((id) => FOOD.includes(id));

export const SAVE_PROBLEMS = {
  offline: "You're offline. Check your connection and try again.",
  unavailable: "We couldn't save that. Your picks are still here, so please try again.",
  signed_out: "You've been signed out.",
  not_ready: "Accounts aren't open yet.",
} as const;
export type SaveProblem = keyof typeof SAVE_PROBLEMS;
export type SaveResult = { ok: true } | { ok: false; problem: SaveProblem };
