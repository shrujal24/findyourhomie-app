"use client";

import { useSyncExternalStore } from "react";
import { PAGE, type ChatFeed, type ChatProblem, type HomieAsk, type Match, type Message } from "@/lib/chat";
import { readChat, sendMessage, sendPhoto } from "@/lib/chat-actions";
import type { LifestyleId } from "@/lib/lifestyle";
import type { Homie, IncomingRequest, SentRequest } from "@/lib/types";
import { newId } from "@/lib/new-id";
import { shrinkPhoto } from "@/lib/shrink-photo";

/**
 * Everything about my chats, in one place, so the list, the badges and an open chat always agree. It lives in memory
 * only, and is emptied on leaving the app's tabs, so one person's chats never show for the next one to log in.
 */
export type Bubble = Omit<Message, "seq"> & {
  /** null until our server has it. */
  seq: number | null;
  state?: "sending" | "failed";
  /** It arrived while the chat was open, so it may move in. */
  fresh?: boolean;
  file?: Blob;
};
type Thread = {
  bubbles: Bubble[];
  /** There are earlier messages to load. */
  more: boolean;
  /** The newest message we have asked for. Not the same as the newest we sent: something of theirs may sit in between. */
  cursor: number;
};
/** A match, or a yes to a room request. `room.mine` when I posted the room. */
export type Celebration = { homie: Homie; chat: string; room?: { title: string; mine: boolean } };
type State = {
  /** What is being celebrated right now. */
  moment: Celebration | null;
  /** "visitor" has no account here, "failed" has never loaded. */
  status: "loading" | "visitor" | "failed" | "ready";
  me: string | null;
  mark: string;
  samples: boolean;
  mine: LifestyleId[];
  /** My main photo. */
  photo: string | null;
  matches: Match[];
  incoming: IncomingRequest[];
  sent: SentRequest[];
  asks: HomieAsk[];
  /** Requests I have answered here, so the deck doesn't ask about them again. */
  answered: string[];
  notices: number;
  suspended: boolean;
  threads: Record<string, Thread>;
};
const EMPTY: State = { moment: null, status: "loading", me: null, photo: null, mark: "", samples: false, mine: [], matches: [], incoming: [], sent: [], asks: [], answered: [], notices: 0, suspended: false, threads: {} };

let state = EMPTY;
/** Goes up with every change made here, so an answer that was already on its way can't undo it. */
let version = 0;
/** Goes up when emptied, so nothing late lands in the next person's app. */
let life = 0;
let open: string | null = null;
let syncing: Promise<boolean> | null = null;
const listeners = new Set<() => void>();
const drafts = new Map<string, string>();

function set(change: Partial<State>) {
  state = { ...state, ...change };
  listeners.forEach((tell) => tell());
}
const subscribe = (tell: () => void) => { listeners.add(tell); return () => { listeners.delete(tell); }; };
export const useChats = () => useSyncExternalStore(subscribe, () => state, () => EMPTY);

export const isVisitor = () => state.status === "visitor";
export const unreadIn = ({ matches }: Pick<State, "matches">) => matches.reduce((sum, m) => sum + m.unread, 0);

export function clearChats() {
  life++; version++; open = null; syncing = null;
  drafts.clear();
  set(EMPTY);
}

/** An open chat counts as read, whatever a slower answer says. */
const settled = (matches: Match[]) => matches.map((m) => (m.id === open && (m.unread || !m.seen) ? { ...m, unread: 0, seen: true } : m));

/** Asks for anything new. False when it couldn't be reached. */
export function syncChats(): Promise<boolean> {
  syncing ??= load().finally(() => { syncing = null; });
  return syncing;
}
async function load(): Promise<boolean> {
  const mine = life, asked = version;
  try {
    const response = await fetch(`/chat-feed?mark=${encodeURIComponent(state.mark)}`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (mine !== life) return true;
    if (!response.ok) throw new Error();
    const feed = (await response.json()) as ChatFeed | { same: true } | { visitor: true };
    if (mine !== life) return true;
    if ("visitor" in feed) { set({ ...EMPTY, status: "visitor" }); return true; }
    if ("same" in feed) return true;
    // Something changed here while this was on its way, so ask once more.
    if (asked !== version) { set({ mark: "" }); return load(); }
    set({ ...(state.me && state.me !== feed.me ? EMPTY : {}), status: "ready", me: feed.me, photo: feed.photo, mark: feed.mark, samples: feed.samples, mine: feed.mine, matches: settled(feed.matches), incoming: feed.incoming, sent: feed.sent, asks: feed.asks, notices: feed.notices, suspended: feed.suspended });
    return true;
  } catch {
    if (mine === life && state.status === "loading") set({ status: "failed" });
    return false;
  }
}

function patchMatch(id: string, change: Partial<Match>) {
  version++;
  set({ mark: "", matches: state.matches.map((m) => (m.id === id ? { ...m, ...change } : m)) });
}
export function dropMatch(id: string) {
  version++;
  const threads = { ...state.threads };
  delete threads[id];
  set({ mark: "", matches: state.matches.filter((m) => m.id !== id), threads });
}
export const dropHomie = (homie: string) => state.matches.filter((m) => m.homie.id === homie).forEach((m) => dropMatch(m.id));
/** I answered a request, or took mine back. The rest follows with the next answer from our server. */
export function dropRequest(id: string) {
  version++;
  set({ mark: "", incoming: state.incoming.filter((r) => r.id !== id), sent: state.sent.filter((r) => r.id !== id) });
}
/** I answered someone who wants to be my homie, here or in the deck. */
export function answeredAsk(homie: string) {
  if (!state.asks.some((a) => a.homie.id === homie)) return;
  version++;
  set({ mark: "", asks: state.asks.filter((a) => a.homie.id !== homie), answered: [...state.answered, homie] });
}
/** I took that answer back. They return with the next answer from our server. False if they weren't waiting for one. */
export function askAgain(homie: string) {
  if (!state.answered.includes(homie)) return false;
  version++;
  set({ mark: "", answered: state.answered.filter((id) => id !== homie) });
  return true;
}
export function sawNotices() { version++; set({ mark: "", notices: 0 }); }
export const celebrate = (moment: Celebration | null) => set({ moment });
export const sawMatch = (id: string) => patchMatch(id, { seen: true });

export const draftFor = (id: string) => drafts.get(id) ?? "";
export const keepDraft = (id: string, text: string) => { drafts.set(id, text); };

const patchThread = (id: string, change: Partial<Thread>) => set({ threads: { ...state.threads, [id]: { ...(state.threads[id] ?? { bubbles: [], more: false, cursor: 0 }), ...change } } });

/** Adds messages without repeating any. Saved ones go in the order our server has them, unsent ones stay last. */
function merge(old: Bubble[], next: Message[], fresh: boolean): Bubble[] {
  const all = new Map(old.map((b) => [b.id, b]));
  // A photo I just sent keeps showing the copy on this phone, so it doesn't blink.
  for (const m of next) { const had = all.get(m.id); all.set(m.id, { ...m, photo: had?.photo ?? m.photo, fresh: had?.fresh ?? fresh }); }
  return [...all.values()].sort((a, b) => (a.seq ?? Infinity) - (b.seq ?? Infinity) || 0);
}
async function page(id: string, place: string): Promise<Message[] | "ended" | "failed"> {
  try {
    const response = await fetch(`/chat-messages?in=${id}${place}`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
    if (response.status === 410) return "ended";
    return response.ok ? ((await response.json()) as Message[]) : "failed";
  } catch { return "failed"; }
}

/** Loads a chat, or whatever is new in it. */
export async function pullChat(id: string): Promise<"ok" | "ended" | "failed"> {
  const mine = life;
  for (;;) {
    const thread = state.threads[id], first = !thread;
    const messages = await page(id, first ? "" : `&after=${thread.cursor}`);
    if (mine !== life) return "ok";
    if (messages === "failed") return "failed";
    if (messages === "ended") { dropMatch(id); return "ended"; }
    if (first || messages.length) {
      const now = state.threads[id];
      patchThread(id, { bubbles: merge(now?.bubbles ?? [], messages, !first), cursor: Math.max(now?.cursor ?? 0, messages.at(-1)?.seq ?? 0), more: first ? messages.length === PAGE : (now?.more ?? false) });
      const last = messages.at(-1);
      if (last && !first) patchMatch(id, { last: { text: last.text ?? "", photo: Boolean(last.photo), mine: last.mine, at: last.at } });
    }
    if (first || messages.length < PAGE) return "ok";
  }
}
export async function pullEarlier(id: string): Promise<boolean> {
  const mine = life, thread = state.threads[id], before = thread?.bubbles.find((b) => b.seq !== null)?.seq;
  if (!thread?.more || !before) return true;
  const messages = await page(id, `&before=${before}`);
  if (mine !== life) return true;
  if (typeof messages === "string") return false;
  patchThread(id, { bubbles: merge(state.threads[id]?.bubbles ?? [], messages, false), more: messages.length === PAGE });
  return true;
}

/** The chat on screen, or none. */
export function openChat(id: string | null) {
  open = id;
  if (id) markRead(id);
}
const readTo = new Map<string, number>();
export function markRead(id: string) {
  const match = state.matches.find((m) => m.id === id), newest = state.threads[id]?.bubbles.findLast((b) => !b.mine && b.seq !== null)?.seq ?? 0;
  if (!match || (match.seen && !match.unread && (readTo.get(id) ?? 0) >= newest)) return;
  if (match.unread || !match.seen) patchMatch(id, { unread: 0, seen: true });
  readTo.set(id, newest);
  readChat(id, newest).catch(() => false).then((ok) => { if (!ok) readTo.delete(id); });
}

const patchBubble = (chat: string, id: string, change: Partial<Bubble>) => {
  const thread = state.threads[chat];
  if (thread) patchThread(chat, { bubbles: thread.bubbles.map((b) => (b.id === id ? { ...b, ...change } : b)) });
};

type Sent = "ok" | "unreadable" | ChatProblem;
/** Shows the message at once, then sends it. A failed one stays, ready to try again. */
export async function sendTo(chat: string, what: { text: string } | { photo: File }): Promise<Sent> {
  const bubble: Bubble = { id: newId(), seq: null, mine: true, text: null, photo: null, at: new Date().toISOString(), state: "sending", fresh: true };
  if ("text" in what) bubble.text = what.text;
  else {
    try { bubble.file = (await shrinkPhoto(what.photo)).file; } catch { return "unreadable"; }
    bubble.photo = URL.createObjectURL(bubble.file);
  }
  patchThread(chat, { bubbles: [...(state.threads[chat]?.bubbles ?? []), bubble] });
  return deliver(chat, bubble);
}
export function sendAgain(chat: string, id: string): Promise<Sent> {
  const bubble = state.threads[chat]?.bubbles.find((b) => b.id === id);
  if (!bubble || bubble.state !== "failed") return Promise.resolve("ok");
  patchBubble(chat, id, { state: "sending" });
  return deliver(chat, bubble);
}
export const forgetUnsent = (chat: string, id: string) => patchThread(chat, { bubbles: state.threads[chat]?.bubbles.filter((b) => b.id !== id || b.state !== "failed") ?? [] });

async function deliver(chat: string, bubble: Bubble): Promise<Sent> {
  const mine = life;
  const send = () => {
    if (!bubble.file) return sendMessage(chat, bubble.id, bubble.text);
    const form = new FormData();
    form.set("photo", bubble.file, "photo.jpg");
    return sendPhoto(chat, bubble.id, form);
  };
  const result = await (navigator.onLine ? send().catch(() => null) : null);
  if (mine !== life) return "ok";
  if (result?.ok) {
    patchThread(chat, { bubbles: merge(state.threads[chat]?.bubbles ?? [], [{ id: bubble.id, mine: true, text: bubble.text, photo: bubble.photo, seq: result.seq, at: result.at }], true) });
    patchMatch(chat, { last: { text: bubble.text ?? "", photo: Boolean(bubble.photo), mine: true, at: result.at } });
    return "ok";
  }
  if (result?.problem === "ended") { dropMatch(chat); return "ended"; }
  // It may have arrived even though the answer didn't, and a check for new messages may already have found it.
  if (state.threads[chat]?.bubbles.find((b) => b.id === bubble.id)?.seq) return "ok";
  patchBubble(chat, bubble.id, { state: "failed" });
  return result?.problem ?? "offline";
}
