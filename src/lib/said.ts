import { HABITS, type Habits } from "./habits";
import { isHabit } from "./onboarding/questions";

/** The habits in a saved row, leaving out anything unknown. */
export const pick = (said: Record<string, unknown>): Habits => Object.fromEntries(HABITS.flatMap(({ id }) => (isHabit(id, said[id]) ? [[id, said[id]]] : [])));
/** "May 14, 2002" */
export const dayLong = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
/** "Jan 5" */
export const monthDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });
