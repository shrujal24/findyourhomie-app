/** A month's budget, in Canadian dollars. The top of the range means that much or more. */
export const BUDGET = { min: 300, max: 3000, step: 25, start: [800, 1000] as [number, number] };
export const RENT = { min: 100, max: 10_000 };

/** What will be saved: inside the range, in steps of $25, and low before high whichever way round it was typed. */
export function tidyBudget([a, b]: [number, number]): [number, number] {
  const fit = (n: number) => Math.min(BUDGET.max, Math.max(BUDGET.min, Math.round((n || 0) / BUDGET.step) * BUDGET.step));
  const [low, high] = [fit(a), fit(b)];
  return low <= high ? [low, high] : [high, low];
}
export const isBudget = (value: unknown): value is [number, number] =>
  Array.isArray(value) && value.length === 2 && value.every((n) => typeof n === "number" && Number.isFinite(n)) && tidyBudget(value as [number, number]).every((n, i) => n === value[i]);

export function rentProblem(value: unknown) {
  if (!value) return "Add the monthly rent.";
  if (!Number.isInteger(value) || (value as number) < RENT.min || (value as number) > RENT.max) return "Enter an amount from $100 to $10,000.";
}
