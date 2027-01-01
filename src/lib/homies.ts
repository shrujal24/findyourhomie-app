import "server-only";
import { getDb } from "./db";
import { readLanguages } from "./languages";
import { FOOD, type LifestyleId } from "./lifestyle";
import { clashes, matchScore, traitsOf, type Living } from "./matching";
import { loadAnswers } from "./onboarding/answers";
import { isBudget } from "./onboarding/amounts";
import { ageOn, isGender, today, type Answers } from "./onboarding/questions";
import { stillNeeded } from "./onboarding/steps";
import { hiddenBecause, type Hidden } from "./onboarding/visible";
import { areaOf, spotOf, type AreaId } from "./places";
import { monthDay, pick } from "./said";
import { stillToAsk, type QuickId } from "./quick-questions";
import { DECK_SIZE, samplesFor } from "./sample-homies";
import { withSamplePhotos } from "./sample-photos";
import type { Homie } from "./types";

/** Everything about someone that other people may see, as the `homies` and `my_matches` database functions give it. */
export type Row = {
  id: string; name: string; age: number | null; photo: string | null; photo_hue: number | null; areas: string[]; budget_min: number | null; budget_max: number | null;
  food: string[] | null; languages: string[] | null; bedtime: string | null; tidiness: string | null; guests: string | null; smoking: string | null; pets: string | null; work_from: string | null; gender: string | null;
  move_when: string | null; move_date: string | null;
  /** The first line they finished about themselves, in the deck only. */
  line_about?: string | null; line?: string | null;
};
const LINES: Record<string, string> = { roommate: "I'm the roommate who", sunday: "My perfect Sunday:", meal: "My go-to meal:" };
export type HomieFeed = {
  /** Real people first, then labelled samples while there are few of them. */
  homies: Homie[];
  /** My own stickers, to show what we share. */
  mine: LifestyleId[];
  moveIn?: string;
  /** My main photo, for the match moment. */
  photo?: string;
  dealBreakers: boolean;
  /** Why other people can't see me, if they can't. */
  hidden: Hidden | null;
  /** What a card between swipes can still ask. */
  ask: QuickId[];
  /** The question to answer before using the app, for an account that left half way. */
  needed: string | null;
};

const AREAS_SHOWN = 2;
/** "Brampton, Ajax +2" */
const placeNames = (areas: AreaId[]) => areas.slice(0, AREAS_SHOWN).map((id) => areaOf(id)!.name).join(", ") + (areas.length > AREAS_SHOWN ? ` +${areas.length - AREAS_SHOWN}` : "");

/** A day that has passed says nothing about when they'll move, so it is left out. */
function moveIn({ move_when, move_date }: Pick<Row, "move_when" | "move_date">) {
  if (move_when === "date" && move_date) return move_date >= today() ? monthDay(move_date) : undefined;
  return move_when === "soon" ? "Moving soon" : move_when === "flexible" ? "Flexible dates" : undefined;
}

/** Someone as others see them, compared with me. */
export function toHomie(row: Row, me: Living): { homie: Homie; living: Living } {
  const areas = (row.areas ?? []).flatMap((id) => areaOf(id)?.id ?? []);
  const budget = [row.budget_min, row.budget_max];
  const them: Living = { areas, budget: isBudget(budget) ? budget : null, food: row.food && FOOD.filter((id) => row.food!.includes(id)), languages: readLanguages(row.languages), habits: pick({ ...row, work: row.work_from }) };
  const file = row.photo?.split("/")[1];
  return { living: them, homie: {
    id: row.id, name: row.name, age: row.age, area: placeNames(areas), spots: areas.map(spotOf), budget: them.budget, moveIn: moveIn(row),
    match: matchScore(me, them), verified: false, lifestyle: traitsOf(them), habits: them.habits, gender: isGender(row.gender) && row.gender !== "unsaid" ? row.gender : undefined,
    headline: row.line && row.line_about && LINES[row.line_about] ? `${LINES[row.line_about]} ${row.line}` : undefined,
    photo: file ? { src: `/homie-photo?of=${row.id}&v=${file}`, direct: true, hue: row.photo_hue ?? undefined } : undefined,
  } };
}

/** Me, as I'm compared with other people. */
export const livingFrom = (answers: Answers): Living => ({ ...answers, habits: pick(answers) });
/** Me, with only what other people may see. */
export function asOthersSee(answers: Answers): Homie | undefined {
  const { name, born, areas, budget, moving, photos: [photo] } = answers, me = livingFrom(answers);
  if (!name) return undefined;
  return {
    id: "me", name, age: born ? ageOn(born) : null, area: placeNames(areas ?? []), spots: [], budget, match: null, verified: false, lifestyle: traitsOf(me), habits: me.habits,
    moveIn: moveIn({ move_when: moving?.when ?? null, move_date: moving?.date ?? null }), photo: photo ? { src: photo, direct: true } : undefined,
  };
}
/** Made-up people, rooms, chats and stories are off (Shrujal, December 31). SAMPLE_HOMIES=on brings them back, labelled. Happening near you keeps its own. */
export const showSamples = () => process.env.SAMPLE_HOMIES === "on";

/** Real people for whoever is signed in, best match first. Must-haves hide people; everything else only ranks. */
export async function loadHomies(): Promise<HomieFeed | { problem: "signed_out" | "not_ready" | "unavailable" }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const [people, mine] = await Promise.all([db.rpc("homies"), loadAnswers(db)]);
  if (people.error) console.error("homies: the deck was not loaded", people.error.code);
  if (people.error || "problem" in mine) return { problem: "unavailable" };
  const { answers } = mine;
  const me = livingFrom(answers), picks = answers.dealBreakers ?? [];
  const real = (people.data as Row[]).map((row) => toHomie(row, me))
    .filter(({ homie, living }) => homie.spots.length > 0 && !clashes(picks, living, me)).map(({ homie }) => homie).sort((a, b) => (b.match ?? -1) - (a.match ?? -1));
  return {
    homies: showSamples() ? [...real, ...withSamplePhotos(samplesFor(me, answers, DECK_SIZE - real.length))] : real,
    mine: traitsOf(me),
    photo: answers.photos[0],
    moveIn: answers.moving?.when === "date" && answers.moving.date ? monthDay(answers.moving.date) : answers.moving?.when === "soon" ? "soon" : undefined,
    dealBreakers: Boolean(answers.dealBreakers?.length),
    hidden: hiddenBecause(answers), ask: stillToAsk(answers), needed: answers.status === "found" ? null : stillNeeded(answers),
  };
}
