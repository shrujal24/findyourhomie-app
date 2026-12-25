"use server";

import { isId, MESSAGE_MAX, REPORT_MAX, REPORT_REASONS, type ChatProblem, type SendResult, type SwipeResult } from "./chat";
import { getDb, type Db } from "./db";

// Server Actions can be called with anything, so each one checks what it is given. The database checks again, and it
// alone decides who may do what: none of these can reach someone I haven't matched with.

const PHOTO_MAX = 1_000_000;

async function call(name: string, args: Record<string, unknown> = {}): Promise<{ data: unknown } | { problem: ChatProblem }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem === "unavailable" ? "unavailable" : "signed_out" };
  return run(db, name, args);
}
async function run(db: Db, name: string, args: Record<string, unknown>): Promise<{ data: unknown } | { problem: ChatProblem }> {
  const { data, error } = await db.rpc(name, args);
  if (!error) return { data };
  if (error.code === "P0002") return { problem: "ended" };
  if (error.code === "54000") return { problem: "too_many" };
  console.error(`chat: ${name} failed`, error.code);
  return { problem: "unavailable" };
}
const done = async (name: string, args: Record<string, unknown>) => !("problem" in (await call(name, args)));

export async function swipe(target: unknown, likes: unknown): Promise<SwipeResult> {
  if (!isId(target) || typeof likes !== "boolean") return { result: "failed" };
  const answer = await call("swipe", { target, likes });
  return "problem" in answer ? { result: "failed" } : (answer.data as SwipeResult);
}
/** "late" means it had already become a match. */
export async function undoSwipe(target: unknown): Promise<"undone" | "late" | "failed"> {
  if (!isId(target)) return "failed";
  const answer = await call("undo_swipe", { target });
  return "problem" in answer ? "failed" : answer.data ? "undone" : "late";
}
export async function forgetPasses() { return done("forget_passes", {}); }
export async function seeMatch(match: unknown) { return isId(match) && done("see_match", { match }); }
export async function readChat(match: unknown, upTo: unknown) { return isId(match) && Number.isSafeInteger(upTo) && done("read_chat", { match, up_to: upTo }); }
export async function unmatch(match: unknown) { return isId(match) && done("unmatch", { match }); }
export async function blockHomie(target: unknown) { return isId(target) && done("block_homie", { target }); }
export async function reportHomie(target: unknown, why: unknown, words: unknown): Promise<"sent" | "too_many" | "failed"> {
  if (!isId(target) || !REPORT_REASONS.some(({ id }) => id === why) || typeof words !== "string" || words.length > REPORT_MAX) return "failed";
  const answer = await call("report_homie", { target, why, words });
  return !("problem" in answer) ? "sent" : answer.problem === "too_many" ? "too_many" : "failed";
}

/** `id` is made by the phone, so sending again after a lost connection never posts twice. */
export async function sendMessage(match: unknown, id: unknown, words: unknown): Promise<SendResult> {
  if (!isId(match) || !isId(id) || typeof words !== "string" || !words.trim() || words.length > MESSAGE_MAX) return { ok: false, problem: "unavailable" };
  return sent(await call("send_message", { match, message: id, words: words.trim() }));
}
export async function sendPhoto(match: unknown, id: unknown, form: FormData): Promise<SendResult> {
  const file = form.get("photo");
  if (!isId(match) || !isId(id) || !(file instanceof Blob) || file.size > PHOTO_MAX) return { ok: false, problem: "unavailable" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Every JPEG starts with these three bytes, whatever the browser called the file.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return { ok: false, problem: "unavailable" };
  const db = await getDb();
  if ("problem" in db) return { ok: false, problem: db.problem === "unavailable" ? "unavailable" : "signed_out" };
  const picture = `${match}/${db.userId}/${id}.jpg`;
  const { error } = await db.chatPhotos.upload(picture, bytes, { contentType: "image/jpeg" });
  // Already there means an earlier try got this far. If the chat has ended, storing is refused and the send below says why.
  if (error && !/exists|duplicate/i.test(error.message)) {
    const answer = await run(db, "chat_messages", { match, after: 0, before: null });
    if (!("problem" in answer)) console.error("chat: a photo was not stored", error.name);
    return { ok: false, problem: "problem" in answer ? answer.problem : "unavailable" };
  }
  return sent(await run(db, "send_message", { match, message: id, picture }));
}
function sent(answer: { data: unknown } | { problem: ChatProblem }): SendResult {
  if ("problem" in answer) return { ok: false, problem: answer.problem };
  const [row] = answer.data as { seq: number; sent_at: string }[];
  return row ? { ok: true, seq: row.seq, at: row.sent_at } : { ok: false, problem: "unavailable" };
}
