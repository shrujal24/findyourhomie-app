"use server";

import { isId, MESSAGE_MAX, REPORT_MAX, REPORT_REASONS, type SendResult, type SwipeResult } from "./chat";
import { call, done, jpegIn, run, type Answer } from "./call";
import { getDb } from "./db";
import { pushAfter } from "./push";

// Server Actions can be called with anything, so each one checks what it is given. The database checks again, and it
// alone decides who may do what: none of these can reach someone I haven't matched with.

export async function swipe(target: unknown, likes: unknown): Promise<SwipeResult> {
  if (!isId(target) || typeof likes !== "boolean") return { result: "failed" };
  const answer = await call("swipe", { target, likes, tell: likes });
  if ("problem" in answer) return { result: "failed" };
  const result = answer.data as SwipeResult;
  if (result.result === "match") pushAfter("news");
  // They hear about it a moment later, so an Undo leaves no trace.
  if (result.result === "saved" && likes) pushAfter("news", true);
  return result;
}
/** "late" means it had already become a match. */
export async function undoSwipe(target: unknown): Promise<"undone" | "late" | "failed"> {
  if (!isId(target)) return "failed";
  const answer = await call("undo_swipe", { target });
  return "problem" in answer ? "failed" : answer.data ? "undone" : "late";
}
export async function forgetPasses() { return done("forget_passes"); }
export async function seeMatch(match: unknown) { return isId(match) && done("see_match", { match }); }
export async function readChat(match: unknown, upTo: unknown) { return isId(match) && Number.isSafeInteger(upTo) && done("read_chat", { match, up_to: upTo }); }
export async function unmatch(match: unknown) { return isId(match) && done("unmatch", { match }); }
export async function blockHomie(target: unknown) { return isId(target) && done("block_homie", { target }); }
export async function unblockHomie(target: unknown) { return isId(target) && done("unblock", { target }); }
/** A room or a story. */
export async function reportThing(what: unknown, target: unknown, why: unknown, words: unknown): Promise<"sent" | "too_many" | "failed"> {
  if ((what !== "room" && what !== "story") || !isId(target) || !REPORT_REASONS.some(({ id }) => id === why) || typeof words !== "string" || words.length > REPORT_MAX) return "failed";
  const answer = await call("report_thing", { what, target, why, words });
  return !("problem" in answer) ? "sent" : answer.problem === "too_many" ? "too_many" : "failed";
}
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
  const bytes = await jpegIn(form);
  if (!isId(match) || !isId(id) || !bytes) return { ok: false, problem: "unavailable" };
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
function sent(answer: Answer): SendResult {
  if ("problem" in answer) return { ok: false, problem: answer.problem };
  const [row] = answer.data as { seq: number; sent_at: string }[];
  if (!row) return { ok: false, problem: "unavailable" };
  pushAfter("messages");
  return { ok: true, seq: row.seq, at: row.sent_at };
}
