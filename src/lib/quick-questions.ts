import type { HabitId } from "./habits";
import type { Answers } from "./onboarding/questions";
import { isLooking } from "./onboarding/steps";

/** What a card between swipes can ask. Habits are answered right there with one tap. The rest open their own page. */
export type QuickId = HabitId | "food" | "languages" | "photo" | "when" | "deal-breakers" | "about-me";

// Easy and useful first. A bigger ask, such as a photo, comes only after a one-tap one.
const ORDER: { id: QuickId; done: (a: Answers) => boolean }[] = [
  { id: "tidiness", done: (a) => a.tidiness !== null },
  { id: "food", done: (a) => a.food !== null },
  { id: "bedtime", done: (a) => a.bedtime !== null },
  { id: "photo", done: (a) => a.photos.length > 0 },
  { id: "languages", done: (a) => a.languages !== null },
  { id: "guests", done: (a) => a.guests !== null },
  { id: "when", done: (a) => a.moving !== null },
  { id: "smoking", done: (a) => a.smoking !== null },
  { id: "deal-breakers", done: (a) => a.dealBreakers !== null },
  { id: "pets", done: (a) => a.pets !== null },
  { id: "work", done: (a) => a.work !== null },
  { id: "about-me", done: (a) => a.prompts !== null },
];

/** What this person hasn't said yet, in the order worth asking. */
export const stillToAsk = (answers: Answers): QuickId[] => (isLooking(answers.intents) ? ORDER.filter((q) => !q.done(answers)).map((q) => q.id) : []);
