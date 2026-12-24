import type { Intent } from "./questions";

/** Every question, in order. `for` limits one to people it makes sense for. */
const STEPS = [
  { id: "intent", path: "/onboarding" },
  { id: "about", path: "/onboarding/about" },
  { id: "work", path: "/onboarding/work" },
  { id: "where", path: "/onboarding/where", for: "looking" },
  { id: "when", path: "/onboarding/when", for: "looking" },
  { id: "budget", path: "/onboarding/budget", for: "looking" },
  { id: "room-where", path: "/onboarding/room-where", for: "room" },
  { id: "room-when", path: "/onboarding/room-when", for: "room" },
  { id: "rent", path: "/onboarding/rent", for: "room" },
  { id: "food", path: "/onboarding/food" },
  { id: "photo", path: "/onboarding/photo" },
  { id: "after", path: "/onboarding/next" },
] as const;
export type StepId = (typeof STEPS)[number]["id"];

export const hasRoom = (intents: readonly Intent[] | null) => Boolean(intents?.includes("have"));
/** Needs a room or wants to team up. Anyone who hasn't said counts too, since most people are looking. */
export const isLooking = (intents: readonly Intent[] | null) => !intents?.length || intents.some((id) => id !== "have");

/** The questions either side of this one for this person, and how full the bar is. */
export function around(id: StepId, intents: readonly Intent[] | null) {
  const mine = STEPS.filter((step) => step.id === id || !("for" in step) || (step.for === "room" ? hasRoom(intents) : isLooking(intents)));
  const at = mine.findIndex((step) => step.id === id);
  // "What do you do?" ends at 30 and food at 50, so these share the space between, however many there are.
  const first = mine.findIndex((step) => "for" in step), count = mine.filter((step) => "for" in step).length;
  return {
    back: mine[at - 1]?.path ?? "/homies",
    next: mine[at + 1]?.path ?? "/homies",
    progress: Math.round(30 + (20 * (at - first + 1)) / (count + 1)),
  };
}
