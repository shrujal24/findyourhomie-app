import { countHabits, fitsHabits, type HabitId } from "./habits";
import { HOMIES, ME } from "./mock-data";
import { cityOf, isInPlace, PROVINCES } from "./places";
import type { Filters, Homie, Room } from "./types";

export const BUDGET_MIN = 400;
export const BUDGET_MAX = 2500;
export const NO_FILTERS: Filters = { place: null, within: 0, budget: [BUDGET_MIN, BUDGET_MAX], food: [], languages: [], habits: {} };

const hasAny = (wanted: string[], has: string[]) => wanted.length === 0 || wanted.some((w) => has.includes(w));

/** `unknownFits` lets through people who haven't answered that one habit, to count who a filter hides. */
export function filterHomies(homies: Homie[], f: Filters, unknownFits?: HabitId) {
  return homies.filter(
    (h) =>
      isInPlace(h.spot, f.place, f.within) &&
      h.budget[0] <= f.budget[1] && h.budget[1] >= f.budget[0] &&
      hasAny(f.food, h.lifestyle) && hasAny(f.languages, h.lifestyle) && fitsHabits([h.habits], f.habits, unknownFits),
  );
}

export function filterRooms(rooms: Room[], f: Filters, unknownFits?: HabitId) {
  return rooms.filter((r) => {
    if (!isInPlace(r.spot, f.place, f.within)) return false;
    if (r.price < f.budget[0] || r.price > f.budget[1]) return false;
    // Whole units have no housemates, so how people live never hides them.
    if (r.household.length === 0) return true;
    if (!hasAny(f.food, r.lifestyle) || !hasAny(f.languages, r.lifestyle)) return false;
    // Everyone living there has to fit: one person at home all day means someone is home all day.
    return fitsHabits(housemates(r).map((h) => h.habits), f.habits, unknownFits);
  });
}

export const housemates = (r: Room) => HOMIES.filter((h) => r.household.includes(h.id));

export function countFilters(f: Filters) {
  const budgetChanged = f.budget[0] !== BUDGET_MIN || f.budget[1] !== BUDGET_MAX;
  return (f.place ? 1 : 0) + (budgetChanged ? 1 : 0) + f.food.length + f.languages.length + countHabits(f.habits);
}

/** Splits someone's lifestyle into what they share with me and what differs. */
export function compare(lifestyle: Homie["lifestyle"]) {
  return {
    shared: lifestyle.filter((id) => ME.lifestyle.includes(id)),
    different: lifestyle.filter((id) => !ME.lifestyle.includes(id)),
  };
}

/** The place and budget in words, for the search summary. */
export function describeSearch({ place, within, budget: [low, high] }: Filters) {
  const city = cityOf(place);
  const where = city ? (within ? `Within ${within} km of ${city.name}` : city.name) : (PROVINCES.find((p) => p.id === place)?.name ?? "Anywhere in Canada");
  const budget = low === BUDGET_MIN && high === BUDGET_MAX ? "any budget" : `${money(low)} to ${money(high)}`;
  return `${where}, ${budget}`;
}

export const money = (n: number) => `$${n.toLocaleString("en-CA")}`;
