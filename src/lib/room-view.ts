import type { HabitId } from "./habits";
import { readLanguages } from "./languages";
import { FOOD } from "./lifestyle";
import { matchScore, traitsOf, type Living } from "./matching";
import { today, type SaidGender, type Stay } from "./onboarding/questions";
import { areaOf, spotOf } from "./places";
import { FEATURES, fileSrc, isWholeKind, kindOf, RULES, STAY_NAMES, type Kind, type RoomStatus } from "./rooms";
import { monthDay, pick } from "./said";
import type { Room } from "./types";

/** A room as the database functions give it. The owner's parts are missing for visitors. */
export type RoomRow = {
  id: string; status: RoomStatus; kind: Kind; title: string; city: string; area: string | null; transit: string | null; price: number; deposit: number | null; utilities: boolean;
  free_when: string; free_date: string | null; stay: Stay; features: string[]; photos: string[]; people: number | null; genders: SaidGender[] | null; food: string[] | null; languages: string[] | null;
  rules: string[]; about: string | null; created_at: string; owner?: string; owner_name?: string | null; owner_age?: number | null; owner_photo?: string | null; owner_hue?: number | null;
} & Record<Exclude<HabitId, "work"> | "work_from", string | null>;

const named = (known: readonly { id: string; label: string }[], ids: string[]) => known.filter(({ id }) => ids.includes(id)).map(({ label }) => label);
const NOWHERE = areaOf("toronto")!;

/** What the people in a home are compared on. */
export function homeOf(row: RoomRow): Living {
  const city = (areaOf(row.city) ?? NOWHERE).id;
  return { areas: [city], budget: [row.price, row.price], food: row.food && FOOD.filter((id) => row.food!.includes(id)), languages: readLanguages(row.languages), habits: pick({ ...row, work: row.work_from }) };
}

/** A listing as others see it, compared with me. */
export function toRoom(row: RoomRow, me: Living | null): Room {
  const city = areaOf(row.city) ?? NOWHERE, home = homeOf(row), whole = isWholeKind(row.kind);
  const face = row.owner_photo?.split("/")[1], photos = row.photos.map((path) => ({ src: fileSrc("room-photo", path), direct: true }));
  return {
    id: row.id, title: row.title, type: (kindOf(row.kind) ?? kindOf("private")!).label, area: row.area ? `${row.area}, ${city.name}` : city.name, spot: spotOf(city.id), price: row.price, utilities: row.utilities,
    moveIn: row.free_when === "flexible" ? "Flexible dates" : row.free_date && row.free_date > today() ? monthDay(row.free_date) : "Free now",
    lease: STAY_NAMES[row.stay], transit: row.transit ?? undefined, features: named(FEATURES, row.features), household: [],
    home: whole ? undefined : { people: row.people, genders: row.genders ?? [], habits: home.habits }, lifestyle: whole ? [] : traitsOf(home), match: whole || !me ? null : matchScore(me, home),
    photo: photos[0], photos, deposit: row.deposit ?? undefined, rules: named(RULES, row.rules), about: row.about ?? undefined, postedAt: row.created_at, freeFrom: row.free_when === "flexible" ? "9" : (row.free_date ?? "0"),
    owner: row.owner && row.owner_name ? { id: row.owner, name: row.owner_name, age: row.owner_age ?? null, photo: face ? { src: `/homie-photo?of=${row.owner}&v=${face}`, direct: true, hue: row.owner_hue ?? undefined } : undefined } : undefined,
  };
}
