import "server-only";
import { getDb } from "./db";
import { HABITS, type Habits } from "./habits";
import { readLanguages } from "./languages";
import { FOOD, type LifestyleId } from "./lifestyle";
import { clashes, matchScore, traitsOf, type Living } from "./matching";
import { loadAnswers } from "./onboarding/answers";
import { isBudget } from "./onboarding/amounts";
import { isGender, isHabit, type Answers } from "./onboarding/questions";
import { hiddenBecause, type Hidden } from "./onboarding/visible";
import { areaOf, spotOf, type AreaId } from "./places";
import { DECK_SIZE, samplesFor } from "./sample-homies";
import type { Homie } from "./types";

/** One row of the `homies` database function: everything about someone that other people may see. */
type Row = {
  id: string; name: string; age: number; photo: string | null; photo_hue: number | null; areas: string[]; budget_min: number | null; budget_max: number | null;
  food: string[] | null; languages: string[] | null; bedtime: string | null; tidiness: string | null; guests: string | null; smoking: string | null; pets: string | null; work_from: string | null; gender: string | null;
};
export type HomieFeed = {
  /** Real people first, then labelled samples while there are few of them. */
  homies: Homie[];
  /** My own stickers, to show what we share. */
  mine: LifestyleId[];
  moveIn?: string;
  dealBreakers: boolean;
  /** Why other people can't see me, if they can't. */
  hidden: Hidden | null;
};

const pick = (said: Record<string, unknown>): Habits => Object.fromEntries(HABITS.flatMap(({ id }) => (isHabit(id, said[id]) ? [[id, said[id]]] : [])));
const AREAS_SHOWN = 2;
/** "Brampton, Ajax +2" */
const placeNames = (areas: AreaId[]) => areas.slice(0, AREAS_SHOWN).map((id) => areaOf(id)!.name).join(", ") + (areas.length > AREAS_SHOWN ? ` +${areas.length - AREAS_SHOWN}` : "");

function toHomie(row: Row, me: Living, answers: Answers): Homie[] {
  const areas = row.areas.flatMap((id) => areaOf(id)?.id ?? []);
  if (!areas.length) return [];
  const budget = [row.budget_min, row.budget_max];
  const them: Living = { areas, budget: isBudget(budget) ? budget : null, food: row.food && FOOD.filter((id) => row.food!.includes(id)), languages: readLanguages(row.languages), habits: pick({ ...row, work: row.work_from }) };
  if (clashes(answers.dealBreakers ?? [], them, me)) return [];
  const file = row.photo?.split("/")[1];
  return [{
    id: row.id, name: row.name, age: row.age, area: placeNames(areas), spots: areas.map(spotOf), budget: them.budget,
    match: matchScore(me, them), verified: false, lifestyle: traitsOf(them), habits: them.habits, gender: isGender(row.gender) && row.gender !== "unsaid" ? row.gender : undefined,
    photo: file ? { src: `/homie-photo?of=${row.id}&v=${file}`, direct: true, hue: row.photo_hue ?? undefined } : undefined,
  }];
}

const monthDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" });

/** Real people for whoever is signed in, best match first. Must-haves hide people; everything else only ranks. */
export async function loadHomies(): Promise<HomieFeed | { problem: "signed_out" | "not_ready" | "unavailable" }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const [people, mine] = await Promise.all([db.rpc("homies"), loadAnswers(db)]);
  if (people.error) console.error("homies: the deck was not loaded", people.error.code);
  if (people.error || "problem" in mine) return { problem: "unavailable" };
  const { answers } = mine;
  const me: Living = { ...answers, habits: pick(answers) };
  const real = (people.data as Row[]).flatMap((row) => toHomie(row, me, answers)).sort((a, b) => (b.match ?? -1) - (a.match ?? -1));
  return {
    homies: process.env.SAMPLE_HOMIES === "off" ? real : [...real, ...samplesFor(me, answers, DECK_SIZE - real.length)],
    mine: traitsOf(me),
    moveIn: answers.moving?.when === "date" && answers.moving.date ? monthDay(answers.moving.date) : answers.moving?.when === "soon" ? "soon" : undefined,
    dealBreakers: Boolean(answers.dealBreakers?.length),
    hidden: hiddenBecause(answers),
  };
}
