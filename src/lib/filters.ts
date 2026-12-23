import { ME } from "./mock-data";
import { isInPlace } from "./places";
import type { Filters, Homie, Room } from "./types";

export const BUDGET_MIN = 400;
export const BUDGET_MAX = 2500;
export const NO_FILTERS: Filters = { place: null, within: 0, budget: [BUDGET_MIN, BUDGET_MAX], food: [], languages: [] };

const hasAny = (wanted: string[], has: string[]) => wanted.length === 0 || wanted.some((w) => has.includes(w));

export function filterHomies(homies: Homie[], f: Filters) {
  return homies.filter(
    (h) =>
      isInPlace(h.spot, f.place, f.within) &&
      h.budget[0] <= f.budget[1] && h.budget[1] >= f.budget[0] &&
      hasAny(f.food, h.lifestyle) && hasAny(f.languages, h.lifestyle),
  );
}

export function filterRooms(rooms: Room[], f: Filters) {
  return rooms.filter((r) => {
    if (!isInPlace(r.spot, f.place, f.within)) return false;
    if (r.price < f.budget[0] || r.price > f.budget[1]) return false;
    // Whole units have no housemates, so food and language never hide them.
    if (r.household.length === 0) return true;
    return hasAny(f.food, r.lifestyle) && hasAny(f.languages, r.lifestyle);
  });
}

export function countFilters(f: Filters) {
  const budgetChanged = f.budget[0] !== BUDGET_MIN || f.budget[1] !== BUDGET_MAX;
  return (f.place ? 1 : 0) + (budgetChanged ? 1 : 0) + f.food.length + f.languages.length;
}

/** Splits someone's lifestyle into what they share with me and what differs. */
export function compare(lifestyle: Homie["lifestyle"]) {
  return {
    shared: lifestyle.filter((id) => ME.lifestyle.includes(id)),
    different: lifestyle.filter((id) => !ME.lifestyle.includes(id)),
  };
}

export const money = (n: number) => `$${n.toLocaleString("en-CA")}`;
