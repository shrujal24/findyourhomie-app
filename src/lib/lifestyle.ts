import type { LifestyleIconName } from "@/components/brand/lifestyle-icon";
import { LANGUAGE_NAMES, type LanguageId } from "./languages";

type Entry = { icon: LifestyleIconName; label: string };

const SPOKEN = Object.fromEntries(Object.entries(LANGUAGE_NAMES).map(([id, label]) => [id, { icon: "speech", label }])) as Record<LanguageId, Entry>;

/** Every lifestyle option in the app. */
export const LIFESTYLE = {
  ...SPOKEN,
  veg: { icon: "salad", label: "Vegetarian" },
  eggetarian: { icon: "egg", label: "Eggetarian" },
  jain: { icon: "sprout", label: "Jain food" },
  halal: { icon: "plate", label: "Halal" },
  nonveg: { icon: "drumstick", label: "Non-veg" },
  vegan: { icon: "carrot", label: "Vegan" },
  early: { icon: "sunrise", label: "Early bird" },
  night: { icon: "moon", label: "Night owl" },
  tidy: { icon: "spray", label: "Super tidy" },
  relaxed: { icon: "basket", label: "Easygoing tidy" },
  quiet: { icon: "headphones", label: "Quiet" },
  social: { icon: "guests", label: "Loves guests" },
  wfh: { icon: "laptop", label: "Mostly home" },
  out: { icon: "bag", label: "Mostly out" },
  mix: { icon: "bus", label: "Home some days" },
  smokefree: { icon: "smokefree", label: "Smoke-free" },
  pets: { icon: "paw", label: "Pet friendly" },
  chai: { icon: "chai", label: "Chai lover" },
  cooks: { icon: "pot", label: "Loves cooking" },
  gym: { icon: "dumbbell", label: "Gym regular" },
} as const satisfies Record<string, Entry>;

export type LifestyleId = keyof typeof LIFESTYLE;

export const FOOD: LifestyleId[] = ["veg", "eggetarian", "jain", "halal", "nonveg", "vegan"];
/** The languages offered as filters. */
export const LANGUAGES: LanguageId[] = ["english", "hindi", "gujarati", "punjabi", "tamil", "telugu", "urdu", "bengali", "marathi", "malayalam", "french"];

/** The one row of chips on a person's card: two that always fit, and languages only when there is nothing else. */
export function onHomieCard(ids: readonly LifestyleId[]): LifestyleId[] {
  const plain = ids.filter((id) => !(id in SPOKEN));
  return (plain.length ? plain : ids).slice(0, 2);
}

/** How many chips fit on a room's swipe card. The panel beside it on computers shows the rest. */
export const CARD_CHIPS = 4;

/** What `toChips` leaves out at this `max`, so another place can show it. */
export function leftOut(ids: readonly LifestyleId[], max: number): LifestyleId[] {
  const plain = ids.filter((id) => !(id in SPOKEN));
  return plain.slice(plain.length < ids.length ? max - 1 : max);
}

export type Chip = Entry & { key: string };

/**
 * Turns lifestyle ids into chips, merging all languages into one:
 * "Speaks Gujarati · Hindi · English". Pass `max` to keep the first few.
 * The language chip is the widest, so it goes last, but it never gets cut by `max`.
 */
export function toChips(ids: readonly LifestyleId[], max = Infinity): Chip[] {
  const spoken = ids.filter((id) => id in SPOKEN);
  const chips: Chip[] = ids.filter((id) => !(id in SPOKEN)).map((id) => ({ key: id, ...LIFESTYLE[id] }));
  if (spoken.length === 0) return chips.slice(0, max);
  const language: Chip = { key: "languages", icon: "speech", label: `Speaks ${spoken.map((id) => LIFESTYLE[id].label).join(" · ")}` };
  return [...chips.slice(0, max - 1), language];
}
