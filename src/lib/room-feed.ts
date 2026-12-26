import "server-only";
import { getDb, getOpenDb } from "./db";
import { livingFrom, showSamples } from "./homies";
import { readLanguages } from "./languages";
import { FOOD, type LifestyleId } from "./lifestyle";
import { homeClashes, matchScore, traitsOf, type Living } from "./matching";
import { HOMIES, ROOMS } from "./mock-data";
import { loadAnswers } from "./onboarding/answers";
import type { Answers } from "./onboarding/questions";
import { stillNeeded } from "./onboarding/steps";
import { areaOf } from "./places";
import { stillToAsk, type QuickId } from "./quick-questions";
import { homeOf, toRoom, type RoomRow } from "./room-view";
import { FEATURES, isWhole, isWholeKind, RULES, type Asked, type Listing, type RoomDraft, type RoomStatus } from "./rooms";
import { pick } from "./said";
import type { Room } from "./types";

/** Fewer real rooms than this, and labelled samples fill the gap. */
const ENOUGH = 8;
/** What a sample home can be compared on: the answers of the sample people in it. */
function sampleHome(room: Room): Living {
  const [first] = HOMIES.filter((h) => room.household.includes(h.id));
  return { areas: [room.spot.city], budget: [room.price, room.price], food: room.lifestyle.filter((id) => FOOD.includes(id)), languages: readLanguages(room.lifestyle), habits: first?.habits ?? {} };
}
function samplesFor(me: Living, answers: Answers): Room[] {
  return ROOMS.filter((r) => isWhole(r) || !homeClashes(answers.dealBreakers ?? [], sampleHome(r), HOMIES.filter((h) => r.household.includes(h.id)).flatMap((h) => h.gender ?? []), me, answers.gender))
    .map((r) => (isWhole(r) ? r : { ...r, match: matchScore(me, sampleHome(r)) }));
}

export type RoomFeed = { rooms: Room[]; mine: LifestyleId[]; ask: QuickId[]; needed: string | null };
const byMatch = (a: Room, b: Room) => (b.match ?? -1) - (a.match ?? -1);

/** Open rooms for whoever is signed in, best match first. My must-haves hide shared homes, never whole places. */
export async function loadRooms(): Promise<RoomFeed | { problem: "signed_out" | "not_ready" | "unavailable" }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const [open, kept, loaded] = await Promise.all([db.rpc("open_rooms"), db.rpc("my_saved_rooms"), loadAnswers(db)]);
  if (open.error || kept.error) console.error("rooms: not loaded", open.error?.code ?? kept.error?.code);
  if (open.error || kept.error || "problem" in loaded) return { problem: "unavailable" };
  const { answers } = loaded, me = livingFrom(answers), saved = new Set((kept.data as { room: RoomRow }[]).map(({ room }) => room.id));
  const real = (open.data as RoomRow[]).filter((row) => isWholeKind(row.kind) || !homeClashes(answers.dealBreakers ?? [], homeOf(row), row.genders ?? [], me, answers.gender))
    .map((row) => ({ ...toRoom(row, me), saved: saved.has(row.id) })).sort(byMatch);
  return { ask: stillToAsk(answers), needed: answers.status === "found" ? null : stillNeeded(answers), mine: traitsOf(me), rooms: showSamples() && real.length < ENOUGH ? [...real, ...samplesFor(me, answers).sort(byMatch)] : real };
}

/** The rooms I kept. `open` is false once one is paused, filled or hidden. */
export async function loadSaved(): Promise<{ rooms: (Room & { open: boolean })[] } | { problem: string }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const [kept, loaded] = await Promise.all([db.rpc("my_saved_rooms"), loadAnswers(db)]);
  if (kept.error || "problem" in loaded) return { problem: "unavailable" };
  const me = livingFrom(loaded.answers);
  return { rooms: (kept.data as { room: RoomRow; open: boolean }[]).map(({ room, open }) => ({ ...toRoom(room, me), saved: true, open })) };
}

export type RoomPage = { room: Room; status: RoomStatus; own: boolean; asked: Asked; visitor: boolean; traits: LifestyleId[]; /** They haven't said when they want to move, which an owner will wonder. */ askWhen: boolean };
/** One room, for its own page. null when it is gone, or not open to this person. */
export async function loadRoom(id: string): Promise<RoomPage | null | { problem: "unavailable" }> {
  const db = await getOpenDb();
  if ("problem" in db) return db.problem === "not_ready" ? null : { problem: "unavailable" };
  const [seen, loaded] = await Promise.all([db.rpc("see_room", { target: id }), db.userId ? loadAnswers() : null]);
  if (seen.error) { console.error("rooms: one was not loaded", seen.error.code); return { problem: "unavailable" }; }
  const row = seen.data as (RoomRow & { mine: boolean; saved: boolean; asked: Asked }) | null;
  if (!row) return null;
  const me = loaded && !("problem" in loaded) ? livingFrom(loaded.answers) : null;
  return { room: { ...toRoom(row, row.mine ? null : me), saved: row.saved }, status: row.status, own: row.mine, asked: row.asked, visitor: !db.userId, traits: me ? traitsOf(me) : [], askWhen: Boolean(loaded && !("problem" in loaded) && !loaded.answers.moving) };
}

export async function loadListings(): Promise<Listing[] | { problem: string }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const { data, error } = await db.rpc("my_rooms");
  if (error) { console.error("rooms: my listings were not loaded", error.code); return { problem: "unavailable" }; }
  return (data as { room: RoomRow; views: number; requests: number; taken_down: boolean }[]).map(({ room, views, requests, taken_down }) => ({ room: toRoom(room, null), status: room.status, views, requests, hidden: taken_down }));
}

/** One of my own listings, ready to change. */
export async function loadDraft(id: string): Promise<RoomDraft | null> {
  const db = await getDb();
  if ("problem" in db) return null;
  const { data } = await db.from("rooms").select("*").eq("id", id).eq("owner", db.userId).maybeSingle();
  const row = data as RoomRow | null;
  if (!row) return null;
  const home = homeOf(row);
  return {
    id: row.id, kind: row.kind, city: areaOf(row.city)?.id ?? null, area: row.area ?? "", transit: row.transit ?? "", price: row.price, deposit: row.deposit, utilities: row.utilities,
    moving: { when: row.free_when as "soon", date: row.free_date ?? "", stay: row.stay }, features: FEATURES.map((f) => f.id).filter((f) => row.features.includes(f)), photos: row.photos,
    people: row.people, genders: row.genders ?? [], food: home.food ?? [], languages: home.languages ?? [], habits: home.habits, rules: RULES.map((r) => r.id).filter((r) => row.rules.includes(r)), title: row.title, about: row.about ?? "",
  };
}
/** What someone told us about their room and themselves in onboarding, so nobody types it twice. */
export function startFrom(a: Answers, id: string): RoomDraft {
  return {
    id, kind: null, city: a.roomCity, area: a.roomArea ?? "", transit: "", price: a.rent, deposit: null, utilities: false, moving: a.roomMoving ?? { when: null, date: "", stay: null }, features: [], photos: [],
    people: null, genders: a.gender && a.gender !== "unsaid" ? [a.gender] : [], food: a.food ?? [], languages: a.languages ?? [], habits: pick(a), rules: [], title: "", about: "",
  };
}
