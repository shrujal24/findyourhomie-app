import type { LifestyleId } from "./lifestyle";

const ABOUT: Partial<Record<LifestyleId, string>> = {
  chai: "Important question: adrak chai or elaichi?",
  veg: "What's your go-to veg dinner on a busy day?",
  eggetarian: "Best way to make eggs? I'm taking notes.",
  jain: "Which Jain dish should everyone try once?",
  halal: "Where's your favourite halal spot around here?",
  nonveg: "Biryani or butter chicken? There's a right answer.",
  vegan: "What's a vegan dish that wins everyone over?",
  cooks: "What do you cook when you have people over?",
  early: "Fellow early bird! What does your morning look like?",
  night: "Fellow night owl! What keeps you up?",
  tidy: "Clean-kitchen people unite. Chore chart or no chore chart?",
  relaxed: "How do you like to split chores at home?",
  pets: "Do you have a pet, or are you the pet-sitter friend?",
  social: "Do you host often, or love being the guest?",
  gym: "Which gym do you go to?",
};
const ANYONE = ["Hi! What are you looking for in a home?", "When are you hoping to move?", "Which areas are you looking at?"];

/** Three ways to start, about things we share where possible. */
export function icebreakers(shared: LifestyleId[]) {
  return [...shared.flatMap((id) => ABOUT[id] || []).slice(0, 2), ...ANYONE].slice(0, 3);
}
