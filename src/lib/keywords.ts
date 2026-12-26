import type { LifestyleIconName } from "@/components/brand/lifestyle-icon";
import type { HabitId } from "./habits";
import { LIFESTYLE, type LifestyleId } from "./lifestyle";
import type { Filters } from "./types";

/** One filter as a single word to tap. */
export type Keyword = { id: string; icon?: LifestyleIconName; label: string; on: (f: Filters) => boolean; flip: (f: Filters) => Filters };

const without = <T,>(list: readonly T[], gone: readonly T[]) => list.filter((x) => !gone.includes(x));

/** `picks` go on and off together. The first one says whether it is on. */
function habit(id: LifestyleId, habitId: HabitId, picks: string[], label: string = LIFESTYLE[id].label): Keyword {
  const on = (f: Filters) => f.habits[habitId]?.includes(picks[0]) ?? false;
  return { id, icon: LIFESTYLE[id].icon, label, on, flip: (f) => ({ ...f, habits: { ...f.habits, [habitId]: [...without(f.habits[habitId] ?? [], picks), ...(on(f) ? [] : picks)] } }) };
}
function choice(id: LifestyleId, key: "food" | "languages", label: string = LIFESTYLE[id].label): Keyword {
  const on = (f: Filters) => f[key].includes(id);
  return { id, icon: LIFESTYLE[id].icon, label, on, flip: (f) => ({ ...f, [key]: on(f) ? without(f[key], [id]) : [...f[key], id] }) };
}
const extra = (id: "transit" | "utilities", label: string): Keyword => ({ id, label, on: (f) => f[id], flip: (f) => ({ ...f, [id]: !f[id] }) });
function listed(key: "types" | "features", label: string): Keyword {
  const on = (f: Filters) => (f[key] as string[]).includes(label);
  return { id: label, label, on, flip: (f) => ({ ...f, [key]: on(f) ? without(f[key] as string[], [label]) : [...f[key], label] }) };
}

const LIVING = [choice("veg", "food"), habit("early", "bedtime", ["early"]), habit("tidy", "tidiness", ["super"]), habit("night", "bedtime", ["late"]), habit("pets", "pets", ["happy", "have"])];

/** Shortcuts to the filters people reach for most. The rest are in the sheet. */
export const KEYWORDS: Record<"homie" | "home", Keyword[]> = {
  homie: [...LIVING, habit("wfh", "work", ["home"]), habit("out", "work", ["out"]), habit("quiet", "guests", ["rarely"], "Few guests"), choice("halal", "food"), choice("jain", "food"), choice("gujarati", "languages", "Speaks Gujarati"), choice("punjabi", "languages", "Speaks Punjabi"), choice("hindi", "languages", "Speaks Hindi")],
  home: [listed("types", "Private room"), extra("transit", "Near transit"), extra("utilities", "Utilities included"), listed("types", "Basement unit"), listed("features", "Furnished"), ...LIVING],
};
