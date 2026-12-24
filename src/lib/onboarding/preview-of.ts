import type { ProfilePreview } from "@/components/onboarding/all-set";
import { money } from "@/lib/filters";
import { HABITS, type HabitId } from "@/lib/habits";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { areaOf } from "@/lib/places";
import { FOOD_NAMES } from "./names";
import { ageOn, type Answers } from "./questions";
import { hasRoom, isLooking } from "./steps";

const TRAITS = 4;

/** Someone's answers as a short profile. Nothing is made up: what they haven't said is left out. */
export function previewOf(a: Answers): ProfilePreview {
  const said = (habit: HabitId) => HABITS.find((h) => h.id === habit)!.options.find((o) => o.id === a[habit])?.label;
  const pets = a.pets === "have" ? "Has a pet" : said("pets");
  // English is so common that it says little, so it goes last.
  const spoken = [...(a.languages ?? [])].sort((x, y) => Number(x === "english") - Number(y === "english")).slice(0, 2).map((id) => LANGUAGE_NAMES[id]);
  const traits = [said("tidiness"), pets, ...spoken, ...(a.food ?? []).map((id) => FOOD_NAMES[id])].filter((t): t is string => Boolean(t)).slice(0, TRAITS);
  const looking = isLooking(a.intents) && a.areas, room = !looking && hasRoom(a.intents) && a.roomCity;
  return {
    title: a.name ? `${a.name}${a.born ? `, ${ageOn(a.born)}` : ""}` : undefined,
    photo: a.photos[0],
    place: looking ? a.areas!.slice(0, 2).map((id) => areaOf(id)?.name).join(", ") : room ? `Room in ${areaOf(a.roomCity)?.name}` : undefined,
    money: isLooking(a.intents) && a.budget ? `${money(a.budget[0])} to ${money(a.budget[1])}` : hasRoom(a.intents) && a.rent ? `${money(a.rent)} a month` : undefined,
    traits,
  };
}
