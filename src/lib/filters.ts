import { countHabits, fitsHabits, type HabitId, type Habits } from "./habits";
import type { LifestyleId } from "./lifestyle";
import { HOMIES, ME } from "./mock-data";
import { isWhole } from "./rooms";
import { cityOf, isInPlace, PROVINCES } from "./places";
import type { SaidGender } from "./onboarding/questions";
import type { Filters, Homie, Room } from "./types";

/** A question that can hide people who haven't answered it. */
export type Asked = HabitId | "gender";

/** Everyone here is someone they'd live with. With `unknownFits`, not having said counts too. */
const fitsGender = (people: { gender?: SaidGender }[], wanted: SaidGender[], unknownFits: boolean) => wanted.length === 0 || people.every(({ gender }) => (gender ? wanted.includes(gender) : unknownFits));
const habitOf = (asked?: Asked) => (asked === "gender" ? undefined : asked);

export const BUDGET_MIN = 400;
export const BUDGET_MAX = 2500;
export const NO_FILTERS: Filters = { place: null, within: 0, budget: [BUDGET_MIN, BUDGET_MAX], food: [], languages: [], habits: {}, genders: [], types: [], features: [], transit: false, utilities: false };

const hasAny = (wanted: string[], has: string[]) => wanted.length === 0 || wanted.some((w) => has.includes(w));

/** Either end of the slider means "no limit". A price nobody has given can't fit a budget someone chose. */
function inBudget(range: [number, number] | null, [low, high]: Filters["budget"]) {
  if (low === BUDGET_MIN && high === BUDGET_MAX) return true;
  return range !== null && (high === BUDGET_MAX || range[0] <= high) && (low === BUDGET_MIN || range[1] >= low);
}

/** `unknownFits` lets through people who haven't answered that one question, to count who a filter hides. */
export function filterHomies(homies: Homie[], f: Filters, unknownFits?: Asked) {
  return homies.filter(
    (h) =>
      (!f.place || h.spots.some((spot) => isInPlace(spot, f.place, f.within))) && inBudget(h.budget, f.budget) &&
      hasAny(f.food, h.lifestyle) && hasAny(f.languages, h.lifestyle) && fitsGender([h], f.genders, unknownFits === "gender") && fitsHabits([h.habits], f.habits, habitOf(unknownFits)),
  );
}

export function filterRooms(rooms: Room[], f: Filters, unknownFits?: Asked) {
  return rooms.filter((r) => {
    if (!isInPlace(r.spot, f.place, f.within)) return false;
    if (!inBudget([r.price, r.price], f.budget)) return false;
    if (f.types.length && !f.types.includes(r.type)) return false;
    if (!f.features.every((name) => r.features.includes(name)) || (f.transit && !r.transit) || (f.utilities && !r.utilities)) return false;
    // Whole units have no housemates, so who lives there and how never hides them. Gender must never narrow a whole unit.
    if (isWhole(r)) return true;
    if (!hasAny(f.food, r.lifestyle) || !hasAny(f.languages, r.lifestyle)) return false;
    // Everyone living there has to fit: one person at home all day means someone is home all day.
    const people = housemates(r);
    return fitsGender(people, f.genders, unknownFits === "gender") && fitsHabits(people.map((h) => h.habits), f.habits, habitOf(unknownFits));
  });
}

/**
 * The people in a home, as far as we know them. A real home gives one set of answers for everyone, so it counts once for
 * each gender living there, or once with an unknown one.
 */
export function housemates(r: Room): { gender?: SaidGender; habits: Habits }[] {
  if (!r.home) return HOMIES.filter((h) => r.household.includes(h.id));
  const { genders, habits } = r.home;
  return genders.length ? genders.map((gender) => ({ gender, habits })) : [{ habits }];
}

/** Room choices only count where they do something. */
export const countRoomFilters = (f: Filters) => f.types.length + f.features.length + Number(f.transit) + Number(f.utilities);
export function countFilters(f: Filters) {
  const budgetChanged = f.budget[0] !== BUDGET_MIN || f.budget[1] !== BUDGET_MAX;
  return (f.place ? 1 : 0) + (budgetChanged ? 1 : 0) + f.genders.length + f.food.length + f.languages.length + countHabits(f.habits);
}

/** Splits someone's lifestyle into what they share with `mine` and what differs. Samples are compared with the sample person. */
export function compare(lifestyle: LifestyleId[], mine: LifestyleId[] = ME.lifestyle) {
  return {
    shared: lifestyle.filter((id) => mine.includes(id)),
    different: lifestyle.filter((id) => !mine.includes(id)),
  };
}

/** The place and budget in words, for the search summary. */
export function describeSearch({ place, within, budget: [low, high] }: Filters) {
  const city = cityOf(place);
  const where = city ? (within ? `Within ${within} km of ${city.name}` : city.name) : (PROVINCES.find((p) => p.id === place)?.name ?? "Anywhere in Canada");
  const budget = low === BUDGET_MIN && high === BUDGET_MAX ? "any budget" : `${money(low)} to ${money(high)}`;
  return `${where}, ${budget}`;
}

/** "Diya, 23", or only the name when the age isn't given. */
export const nameAge = ({ name, age }: { name: string; age: number | null }) => (age === null ? name : `${name}, ${age}`);

export const money = (n: number) => `$${n.toLocaleString("en-CA")}`;
