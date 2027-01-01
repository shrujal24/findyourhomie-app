import type { Answers, Intent } from "./questions";

/**
 * What we ask before someone gets in: only what matching can't work without, plus food and languages, so the very
 * first card already has a match score, and a photo, so others see a face from the start (Shrujal's choice; it can be skipped). Everything else is asked later, when it matters: on a card between swipes
 * (`src/lib/quick-questions.ts`), when asking about a room, when posting one, or on Me, Edit profile.
 * `for` limits a question to people it makes sense for.
 */
const START = [
  { id: "intent", path: "/onboarding" },
  { id: "about", path: "/onboarding/about" },
  { id: "where", path: "/onboarding/where", for: "looking" },
  { id: "budget", path: "/onboarding/budget", for: "looking" },
  { id: "food", path: "/onboarding/food", for: "looking" },
  { id: "languages", path: "/onboarding/languages", for: "looking" },
  { id: "photo", path: "/onboarding/photo" },
  { id: "all-set", path: "/onboarding/all-set" },
] as const;
type LaterId = "work" | "when" | "room-where" | "room-when" | "rent" | "bedtime" | "tidiness" | "guests" | "smoking" | "pets" | "work-from" | "deal-breakers" | "about-me" | "notifications";
export type StepId = (typeof START)[number]["id"] | LaterId;

/** Where a question can be opened from, and goes back to, as in `/onboarding/food?from=profile`. Never an address from the link itself. */
const PLACES = { homies: "/homies", rooms: "/rooms", me: "/me", profile: "/me/profile", settings: "/me/settings", post: "/post-room" } as const;
export type Place = keyof typeof PLACES;
const placeOf = (from: string | null) => (from && Object.hasOwn(PLACES, from) ? PLACES[from as Place] : null);

export const hasRoom = (intents: readonly Intent[] | null) => Boolean(intents?.includes("have"));
/** Needs a room or wants to team up. Anyone who hasn't said counts too, since most people are looking. */
export const isLooking = (intents: readonly Intent[] | null) => !intents?.length || intents.some((id) => id !== "have");

/** What comes either side of this question for this person, and how full the bar is. There is no bar when changing one answer. */
export function around(id: StepId, intents: readonly Intent[] | null, from: string | null): { back: string; next: string; progress?: number } {
  const mine = START.filter((step) => !("for" in step) || isLooking(intents)), at = mine.findIndex((step) => step.id === id), place = placeOf(from);
  if (place || at < 0) return { back: place ?? PLACES.profile, next: place ?? PLACES.profile };
  return { back: mine[at - 1]?.path ?? "/homies", next: mine[at + 1]?.path ?? "/homies", progress: Math.round(((at + 1) / mine.length) * 100) };
}

/** The first question still needed before someone can use the app, or null when we have enough. */
export function stillNeeded({ intents, name, born, areas }: Pick<Answers, "intents" | "name" | "born" | "areas">) {
  return !intents ? "/onboarding" : !name || !born ? "/onboarding/about" : isLooking(intents) && !areas ? "/onboarding/where" : null;
}
