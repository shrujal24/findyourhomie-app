import type { LifestyleIconName } from "@/components/brand/lifestyle-icon";

type Entry = { icon: LifestyleIconName; label: string };

/** Every lifestyle option in the app. */
export const LIFESTYLE = {
  veg: { icon: "salad", label: "Vegetarian" },
  eggetarian: { icon: "egg", label: "Eggetarian" },
  jain: { icon: "sprout", label: "Jain food" },
  halal: { icon: "plate", label: "Halal" },
  nonveg: { icon: "drumstick", label: "Non-veg" },
  vegan: { icon: "carrot", label: "Vegan" },
  english: { icon: "speech", label: "English" },
  hindi: { icon: "speech", label: "Hindi" },
  gujarati: { icon: "speech", label: "Gujarati" },
  punjabi: { icon: "speech", label: "Punjabi" },
  tamil: { icon: "speech", label: "Tamil" },
  telugu: { icon: "speech", label: "Telugu" },
  urdu: { icon: "speech", label: "Urdu" },
  bengali: { icon: "speech", label: "Bengali" },
  marathi: { icon: "speech", label: "Marathi" },
  malayalam: { icon: "speech", label: "Malayalam" },
  french: { icon: "speech", label: "French" },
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
export const LANGUAGES: LifestyleId[] = ["english", "hindi", "gujarati", "punjabi", "tamil", "telugu", "urdu", "bengali", "marathi", "malayalam", "french"];

export type Chip = Entry & { key: string };

/**
 * Turns lifestyle ids into chips, merging all languages into one:
 * "Speaks Gujarati · Hindi · English". Pass `max` to keep the first few.
 * The language chip is the widest, so it goes last, but it never gets cut by `max`.
 */
export function toChips(ids: readonly LifestyleId[], max = Infinity): Chip[] {
  const spoken = ids.filter((id) => LANGUAGES.includes(id));
  const chips: Chip[] = ids.filter((id) => !LANGUAGES.includes(id)).map((id) => ({ key: id, ...LIFESTYLE[id] }));
  if (spoken.length === 0) return chips.slice(0, max);
  const language: Chip = { key: "languages", icon: "speech", label: `Speaks ${spoken.map((id) => LIFESTYLE[id].label).join(" · ")}` };
  return [...chips.slice(0, max - 1), language];
}
