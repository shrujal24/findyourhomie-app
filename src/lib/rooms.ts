import type { HabitId, Habits } from "./habits";
import { HABITS } from "./habits";
import { isLanguages, type LanguageId } from "./languages";
import type { LifestyleId } from "./lifestyle";
import { rentProblem } from "./onboarding/amounts";
import { dayProblem, isFood, isHabit, isStay, isWhen, promptProblem, tidy, today, type Moving, type SaidGender, type Stay } from "./onboarding/questions";
import { areaOf, type AreaId } from "./places";
import type { Room } from "./types";

/** Listings, as the phone and our server both know them. */

export const KINDS = [
  { id: "private", label: "Private room", note: "Your own bedroom in a shared home" },
  { id: "shared", label: "Shared room", note: "A bed in a room you share" },
  { id: "basement", label: "Basement unit", note: "A room or suite downstairs" },
  { id: "sublet", label: "Sublet", note: "Someone takes over for a while" },
  { id: "apartment", label: "Whole apartment", note: "The whole place, no housemates" },
  { id: "house", label: "Whole house", note: "The whole place, no housemates" },
] as const;
export type Kind = (typeof KINDS)[number]["id"];
export const kindOf = (id: unknown) => KINDS.find((k) => k.id === id);
/** Nobody lives there yet, so human rights rules apply: who someone is can never be part of the search or the listing. */
export const isWholeKind = (kind: Kind | null) => kind === "apartment" || kind === "house";
export const isWhole = (room: Pick<Room, "type">) => room.type.startsWith("Whole");

export const FEATURES = [
  { id: "furnished", label: "Furnished" }, { id: "bath", label: "Private bath" }, { id: "laundry", label: "Laundry" }, { id: "parking", label: "Parking" },
  { id: "wifi", label: "Wi-Fi" }, { id: "kitchen", label: "Kitchen" }, { id: "entrance", label: "Own entrance" }, { id: "desk", label: "Desk" }, { id: "closet", label: "Closet" },
  { id: "ac", label: "Air conditioning" }, { id: "dishwasher", label: "Dishwasher" }, { id: "balcony", label: "Balcony" }, { id: "gym", label: "Gym" },
] as const;
export type FeatureId = (typeof FEATURES)[number]["id"];
/** The ones worth filtering by. */
export const FEATURE_FILTERS = FEATURES.slice(0, 4);

export const RULES = [
  { id: "nosmoking", label: "No smoking inside" }, { id: "nopets", label: "No pets" }, { id: "vegkitchen", label: "Veg kitchen" },
  { id: "quiet", label: "Quiet after 10" }, { id: "noparties", label: "No parties" }, { id: "noshoes", label: "Shoes off inside" },
] as const;
export type RuleId = (typeof RULES)[number]["id"];

export const STAY_NAMES: Record<Stay, string> = { short: "Under 6 months", medium: "6 to 12 months", long: "Over a year", unsure: "Flexible" };

export const ROOM_PHOTOS = 12;
export const TITLE = { min: 5, max: 60 };
export const PLACE_MAX = 60;
export const ABOUT_MAX = 600;
export const PEOPLE_MAX = 12;
export const NOTE_MAX = 200;
export const DEPOSIT_MAX = 20_000;

/** A listing while it is being written. */
export type RoomDraft = {
  /** Made by the phone, so publishing twice after a lost connection never makes two listings. */
  id: string;
  kind: Kind | null;
  city: AreaId | null; area: string; transit: string;
  price: number | null; deposit: number | null; utilities: boolean; moving: Moving; features: FeatureId[];
  /** The cover first, as "owner/file.jpg". */
  photos: string[];
  people: number | null; genders: SaidGender[]; food: LifestyleId[]; languages: LanguageId[]; habits: Habits; rules: RuleId[];
  title: string; about: string;
};

export const ROOM_STEPS = ["type", "place", "details", "photos", "household", "preview"] as const;
export type RoomStep = (typeof ROOM_STEPS)[number];
/** Whole places skip the household: there is nobody to describe. */
export const stepsFor = (kind: Kind | null) => ROOM_STEPS.filter((s) => s !== "household" || !isWholeKind(kind));

export type Wrong = { field: string; message: string };
/** The first thing to fix in one step. `from` is the earliest day allowed. */
export function wrongIn(step: RoomStep, d: RoomDraft, from = today()): Wrong | undefined {
  const contact = (field: string, text: string) => { const message = promptProblem(text); return message ? { field, message } : undefined; };
  switch (step) {
    case "type": return d.kind ? undefined : { field: "kind", message: "Pick what you're renting out." };
    case "place": return d.city ? contact("area", d.area) ?? contact("transit", d.transit) : { field: "city", message: "Pick a city from the list." };
    case "details": {
      const rent = rentProblem(d.price), { when, date, stay } = d.moving;
      if (rent) return { field: "price", message: rent };
      if (d.deposit !== null && (!Number.isInteger(d.deposit) || d.deposit < 0 || d.deposit > DEPOSIT_MAX)) return { field: "deposit", message: "Enter an amount up to $20,000." };
      if (!when) return { field: "when", message: "Pick when it's free." };
      const day = when === "date" ? dayProblem(date, from) : undefined;
      if (day) return { field: "date", message: day };
      return stay ? undefined : { field: "stay", message: "Pick a length of stay." };
    }
    case "photos": return d.photos.length ? undefined : { field: "photos", message: "Add at least one photo. Rooms with photos get far more trust." };
    case "household": return isWholeKind(d.kind) || d.people ? undefined : { field: "people", message: "Say how many people live there now." };
    case "preview": {
      const title = tidy(d.title, TITLE.max);
      if (title.length < TITLE.min) return { field: "title", message: "Give it a short title." };
      return contact("title", title) ?? contact("about", d.about);
    }
  }
}
/** The first step that still needs something. */
export const firstGap = (d: RoomDraft, from?: string) => stepsFor(d.kind).find((s) => wrongIn(s, d, from));

export const startTitle = (d: Pick<RoomDraft, "kind" | "city" | "area">) => {
  const place = d.area.trim() || areaOf(d.city)?.name, kind = kindOf(d.kind)?.label;
  return kind && place ? `${kind} in ${place}`.slice(0, TITLE.max) : "";
};

const some = <T extends string>(known: readonly { id: T }[], value: unknown): T[] => (Array.isArray(value) ? known.map((k) => k.id).filter((id) => value.includes(id)) : []);
const GENDERS: { id: SaidGender }[] = [{ id: "woman" }, { id: "man" }, { id: "nonbinary" }];
const text = (value: unknown, max: number) => tidy(value, max);
/** Keeps line breaks, which a description may need. */
const paragraph = (value: unknown) => (typeof value === "string" ? value.replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, ABOUT_MAX).trim() : "");

/** Whatever a phone sends or remembers, as a draft we can trust to have the right shape. */
export function readDraft(value: unknown, start: RoomDraft): RoomDraft {
  if (typeof value !== "object" || value === null) return start;
  const v = value as Partial<Record<keyof RoomDraft, unknown>>, moving = (v.moving ?? {}) as Partial<Moving>, habits = (v.habits ?? {}) as Record<string, unknown>;
  const number = (n: unknown) => (typeof n === "number" && Number.isInteger(n) ? n : null);
  return {
    id: typeof v.id === "string" ? v.id : start.id,
    kind: kindOf(v.kind)?.id ?? null,
    city: areaOf(v.city as string)?.id ?? null, area: text(v.area, PLACE_MAX), transit: text(v.transit, PLACE_MAX),
    price: number(v.price), deposit: number(v.deposit), utilities: v.utilities === true,
    moving: { when: isWhen(moving.when) ? moving.when : null, date: typeof moving.date === "string" ? moving.date : "", stay: isStay(moving.stay) ? moving.stay : null },
    features: some(FEATURES, v.features), photos: Array.isArray(v.photos) ? v.photos.filter((p): p is string => typeof p === "string").slice(0, ROOM_PHOTOS) : [],
    people: number(v.people), genders: some(GENDERS, v.genders), food: isFood(v.food) ? v.food : [], languages: isLanguages(v.languages) ? v.languages : [],
    habits: Object.fromEntries(HABITS.flatMap(({ id }) => (isHabit(id, habits[id]) ? [[id, habits[id]]] : []))) as Habits,
    rules: some(RULES, v.rules), title: text(v.title, TITLE.max), about: paragraph(v.about),
  };
}

/** Columns of the rooms table. The database checks them again. For a whole place, everything about people stays out. */
export function rowOf(d: RoomDraft) {
  const whole = isWholeKind(d.kind), home = <T,>(value: T) => (whole ? null : value), habit = (id: HabitId) => home(d.habits[id] ?? null);
  return {
    kind: d.kind, title: d.title, city: d.city, area: d.area || null, transit: d.transit || null, price: d.price, deposit: d.deposit, utilities: d.utilities,
    free_when: d.moving.when, free_date: d.moving.when === "date" ? d.moving.date : null, stay: d.moving.stay, features: d.features, photos: d.photos,
    people: home(d.people), genders: home(d.genders), food: home(d.food), languages: home(d.languages),
    bedtime: habit("bedtime"), tidiness: habit("tidiness"), guests: habit("guests"), smoking: habit("smoking"), pets: habit("pets"), work_from: habit("work"),
    rules: whole ? [] : d.rules, about: d.about || null,
  };
}

export type RoomStatus = "active" | "paused" | "filled";
export type Listing = { room: Room; status: RoomStatus; views: number; requests: number; hidden: boolean };
export type AskResult = "sent" | "gone" | "profile" | "later" | "too_many" | "signed_out" | "failed";
export type PublishResult = { ok: true } | { ok: false; problem: "profile" | "too_many" | "suspended" | "signed_out" | "unavailable" };
/** The state of my own request for a room. */
export type Asked = "pending" | "accepted" | "closed" | null;

export const fileSrc = (route: "room-photo" | "story-photo", path: string) => { const [of, v] = path.split("/"); return `/${route}?of=${of}&v=${v}`; };
