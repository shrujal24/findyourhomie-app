import type { Habits } from "./habits";
import { LANGUAGES, FOOD, LIFESTYLE, type LifestyleId } from "./lifestyle";
import { AREAS, areaOf, cityOf, PROVINCES, type Spot } from "./places";
import { FEATURE_FILTERS, KINDS } from "./rooms";
import type { Homie, Room } from "./types";

/**
 * Search in plain words: "brampton under 900 veg". Every word has to fit. It only reads what a card already shows, and never
 * what people wrote freely about themselves or a home, so nobody can be picked out by religion or caste that way.
 */
type Query = { words: string[]; low: number; high: number; exact: number | null };

const FILLER = new Set("a an and any around at budget cad for from homie homies i in is looking me month monthly near of on or people per place please rent room rooms roommate someone speaking speaks that the to with who under below max over above min upto less more than least".split(" "));
const NUMBER = String.raw`\$?\s?(\d{1,2}(?:\.\d)?k|\d{3,5})`;
const amount = (s: string) => (s.endsWith("k") ? parseFloat(s) * 1000 : Number(s));

export function readSearch(text: string): Query {
  let left = text.toLowerCase().replace(/(\d),(\d{3})/g, "$1$2").replace(/\bnon[\s-]+(?=\w)/g, "non"), low = 0, high = Infinity, exact: number | null = null;
  const take = (pattern: string, use: (...n: number[]) => void) => { left = left.replace(new RegExp(pattern), (_, ...m) => { use(...m.filter((x) => typeof x === "string").slice(0, -1).map(amount)); return " "; }); };
  take(`${NUMBER}\\s*(?:-|–|to)\\s*${NUMBER}`, (a, b) => { low = Math.min(a, b); high = Math.max(a, b); });
  take(`(?:under|below|max|up to|upto|less than|<)\\s*${NUMBER}`, (n) => { high = n; });
  take(`(?:over|above|min|at least|more than|>)\\s*${NUMBER}`, (n) => { low = n; });
  take(NUMBER, (n) => { exact = n; });
  // A number they are still typing says nothing yet. "Feb 1" is a date and stays.
  left = left.replace(/(^|[^a-z\s]\s*|\b(?:under|below|over|above|max|min|to|than|least)\s+)\$?\d{0,2}\s*$/, "$1");
  return { words: left.split(/[^a-z0-9]+/).filter((w) => w && !FILLER.has(w)), low, high, exact };
}

const split = (texts: (string | undefined)[]) => texts.flatMap((t) => { const s = (t ?? "").toLowerCase().replace(/\bnon-/g, "non"); return [...s.split(/[^a-z0-9]+/), ...s.split(/[\s,·]+/).map((w) => w.replace(/[^a-z0-9]/g, ""))]; }).filter(Boolean);

/** One wrong, missing or extra letter. */
function nearly(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, slips = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++slips > 1) return false;
    if (a.length >= b.length) i++;
    if (b.length >= a.length) j++;
  }
  return slips + (a.length - i) + (b.length - j) <= 1;
}

/** Small spelling slips are forgiven in place names only. Elsewhere one letter can change the meaning. */
function fits(words: string[], places: string[], rest: string[]) {
  return words.every((w) => places.some((p) => p.startsWith(w) || (w.length > 4 && nearly(w, p))) || rest.some((r) => r.startsWith(w)));
}

const placeWords = (area: string, spots: Spot[]) => split([area, ...spots.flatMap(({ city }) => { const c = cityOf(city); return [c?.name, PROVINCES.find((p) => p.id === c?.province)?.name]; })]);
/** Other words people use for the same thing. */
const ALSO: Partial<Record<LifestyleId, string>> = { night: "late", wfh: "wfh remote works from home", tidy: "clean", smokefree: "nonsmoker no smoking", social: "social party parties hosting", pets: "pets", cooks: "cook cooks" };
const ways = (ids: LifestyleId[]) => ids.flatMap((id) => [LIFESTYLE[id].label, ALSO[id]]);
const habitWords = (h: Habits) => [h.guests === "rarely" ? "quiet calm" : undefined, h.pets === "have" ? "pet pets" : undefined, h.tidiness === "enough" ? "tidy clean" : undefined];

export function searchHomies(homies: Homie[], text: string) {
  const { words, low, high, exact } = readSearch(text), money = low > 0 || high < Infinity || exact !== null;
  if (!words.length && !money) return homies;
  return homies.filter((h) => {
    if (money && (!h.budget || h.budget[0] > (exact ?? high) || h.budget[1] < (exact ?? low))) return false;
    return fits(words, placeWords(h.area, h.spots), split([h.name, h.role, h.moveIn, ...ways(h.lifestyle), ...habitWords(h.habits)]));
  });
}

export function searchRooms(rooms: Room[], text: string) {
  const { words, low, high, exact } = readSearch(text);
  if (!words.length && !low && high === Infinity && exact === null) return rooms;
  // One amount means "I can pay up to this".
  return rooms.filter((r) => r.price >= low && r.price <= Math.min(high, exact ?? Infinity) &&
    fits(words, placeWords(r.area, [r.spot]), split([r.title, r.type, r.moveIn, r.transit && `transit ${r.transit}`, r.utilities ? "utilities included" : undefined, ...r.features, ...ways(r.lifestyle), ...habitWords(r.home?.habits ?? {})])));
}

/** What to tap instead of typing. */
export const IDEAS = {
  homies: ["Brampton", "Under $900", "Vegetarian", "Early bird", "Punjabi", "Smoke-free"],
  rooms: ["Mississauga", "Under $900", "Basement", "Furnished", "Parking", "Whole apartment"],
};
const COMMON = [...AREAS.map((a) => areaOf(a.id)!.name), ...FOOD.map((id) => LIFESTYLE[id].label), ...LANGUAGES.map((id) => LIFESTYLE[id].label)];
const VOCABULARY = {
  homies: [...COMMON, ...(["early", "night", "tidy", "wfh", "smokefree", "pets"] as const).map((id) => LIFESTYLE[id].label)],
  rooms: [...COMMON, ...KINDS.map((k) => k.label), ...FEATURE_FILTERS.map((f) => f.label)],
};

/** Ways to finish the word being typed, as whole searches. */
export function finish(kind: keyof typeof IDEAS, text: string): { label: string; text: string }[] {
  const typed = text.toLowerCase().trimStart();
  if (!typed) return IDEAS[kind].map((label) => ({ label, text: label }));
  const last = typed.match(/[a-z][a-z-]*$/)?.[0] ?? "";
  if (last.length < 2) return [];
  return [...new Set(VOCABULARY[kind])].filter((v) => v.toLowerCase().startsWith(last) && v.toLowerCase() !== last).slice(0, 4)
    .map((label) => ({ label, text: `${text.trimStart().slice(0, -last.length)}${label}` }));
}
