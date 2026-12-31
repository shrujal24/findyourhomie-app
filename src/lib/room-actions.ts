"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { call, done, jpegIn } from "./call";
import { isId } from "./chat";
import { getDb, type Db } from "./db";
import { pushAfter } from "./push";
import { today, promptProblem, tidy } from "./onboarding/questions";
import { firstGap, NOTE_MAX, readDraft, rowOf, type AskResult, type PublishResult, type RoomDraft, type RoomStatus } from "./rooms";

// Server Actions can be called with anything, so each one checks what it is given. The database checks again.

const BLANK: RoomDraft = { id: "", kind: null, city: null, area: "", transit: "", price: null, deposit: null, utilities: false, moving: { when: null, date: "", stay: null }, features: [], photos: [], people: null, genders: [], food: [], languages: [], habits: {}, rules: [], title: "", about: "" };

export async function passRoom(target: unknown) { return isId(target) && done("pass_room", { target }); }
export async function unpassRoom(target: unknown) { return isId(target) && done("unpass_room", { target }); }
export async function forgetRoomPasses() { return done("forget_room_passes"); }
export async function saveRoom(target: unknown, keep: unknown) { return isId(target) && typeof keep === "boolean" && done("save_room", { target, keep }); }
export async function viewedRoom(target: unknown) { return isId(target) && done("viewed_room", { target }); }

export async function requestRoom(target: unknown, note: unknown): Promise<AskResult> {
  const words = tidy(note, NOTE_MAX);
  if (!isId(target) || promptProblem(words)) return "failed";
  const answer = await call("request_room", { target, words });
  if ("problem" in answer) return answer.problem === "signed_out" ? "signed_out" : "failed";
  if (answer.data === "sent") pushAfter("news", true);
  return answer.data as AskResult;
}
/** "late" means the owner has already answered. */
export async function withdrawRequest(target: unknown): Promise<"done" | "late" | "failed"> {
  if (!isId(target)) return "failed";
  const answer = await call("withdraw_request", { target });
  return "problem" in answer ? "failed" : answer.data ? "done" : "late";
}
export async function answerRequest(target: unknown, yes: unknown): Promise<{ result: "accepted"; match: string } | { result: "closed" | "gone" | "failed" }> {
  if (!isId(target) || typeof yes !== "boolean") return { result: "failed" };
  const answer = await call("answer_request", { target, yes });
  if ("problem" in answer) return { result: "failed" };
  const result = answer.data as { result: "accepted"; match: string };
  if (result.result === "accepted") pushAfter("news");
  return result;
}

const ownFile = (db: Db, path: string) => new RegExp(`^${db.userId}/[0-9a-f-]{36}\\.jpg$`).test(path);

/** Stores a photo before the listing exists. It opens for nobody else until a listing uses it. */
export async function addRoomPhoto(form: FormData): Promise<{ path: string } | { problem: "signed_out" | "unavailable" }> {
  const bytes = await jpegIn(form), db = await getDb();
  if ("problem" in db) return { problem: db.problem === "unavailable" ? "unavailable" : "signed_out" };
  if (!bytes) return { problem: "unavailable" };
  const path = `${db.userId}/${randomUUID()}.jpg`;
  const { error } = await db.roomPhotos.upload(path, bytes, { contentType: "image/jpeg" });
  if (error) { console.error("rooms: a photo was not stored", error.name); return { problem: "unavailable" }; }
  return { path };
}
/** Deletes photos of mine that no listing uses any more. */
async function clearPhotos(db: Db, paths: string[]) {
  if (!paths.length) return;
  const { data, error } = await db.from("rooms").select("photos").eq("owner", db.userId);
  if (error) return;
  const used = new Set((data as { photos: string[] }[]).flatMap((r) => r.photos)), loose = paths.filter((p) => ownFile(db, p) && !used.has(p));
  if (loose.length && (await db.roomPhotos.remove(loose)).error) console.error("rooms: old photos were not deleted");
}
export async function dropRoomPhoto(path: unknown): Promise<void> {
  const db = await getDb();
  if (!("problem" in db) && typeof path === "string") await clearPhotos(db, [path]);
}

/** Posts a new listing, or saves changes to one of mine. */
export async function publishRoom(given: unknown, changing: unknown): Promise<PublishResult> {
  const draft = readDraft(given, BLANK), db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem === "unavailable" ? "unavailable" : "signed_out" };
  // Our server may already be on tomorrow, so yesterday passes here. The phone checks its own today.
  if (!isId(draft.id) || !draft.photos.every((p) => ownFile(db, p)) || firstGap(draft, today(new Date(Date.now() - 86_400_000)))) return { ok: false, problem: "unavailable" };
  const row = rowOf(draft);
  if (changing) {
    const before = await db.from("rooms").select("photos").eq("id", draft.id).eq("owner", db.userId).maybeSingle();
    const { data, error } = await db.from("rooms").update(row).eq("id", draft.id).eq("owner", db.userId).select("id");
    if (error || !data?.length) { console.error("rooms: a change was not saved", error?.code); return { ok: false, problem: "unavailable" }; }
    await clearPhotos(db, ((before.data?.photos ?? []) as string[]).filter((p) => !draft.photos.includes(p)));
  } else {
    const { error } = await db.from("rooms").insert({ id: draft.id, ...row });
    // Already there means an earlier try got this far.
    if (error && error.code !== "23505") {
      console.error("rooms: a listing was not posted", error.code);
      return { ok: false, problem: error.code === "P0003" ? "profile" : error.code === "54000" ? "too_many" : error.code === "42501" ? "suspended" : "unavailable" };
    }
  }
  refresh();
  return { ok: true };
}
const refresh = () => { revalidatePath("/me/listings"); revalidatePath("/rooms"); };

export async function setRoomStatus(target: unknown, status: RoomStatus): Promise<boolean> {
  if (!isId(target) || !["active", "paused", "filled"].includes(status)) return false;
  const answer = await call("set_room_status", { target, now_is: status });
  if ("problem" in answer || !answer.data) return false;
  refresh();
  return true;
}
export async function deleteRoom(target: unknown): Promise<boolean> {
  const db = await getDb();
  if ("problem" in db || !isId(target)) return false;
  const { data } = await db.from("rooms").select("photos").eq("id", target).eq("owner", db.userId).maybeSingle();
  if (!(await done("delete_room", { target }))) return false;
  await clearPhotos(db, (data?.photos ?? []) as string[]);
  refresh();
  return true;
}
