import type { LifestyleId } from "./lifestyle";
import type { Homie, IncomingRequest, SentRequest } from "./types";

/** What the phone and our server say to each other about matches and messages. */

export type Match = {
  id: string;
  /** When we matched. */
  at: string;
  /** False until I've been told about it. */
  seen: boolean;
  homie: Homie;
  last: { text: string; photo: boolean; mine: boolean; at: string } | null;
  unread: number;
  /** The room it is about, when it began with a room request. `mine` when I posted it. */
  room?: { id: string; title: string; price: number; mine: boolean };
};
export type HomieAsk = { homie: Homie; at: string };
/** `mark` changes whenever there is anything new, so an unchanged one gets a tiny answer. */
export type ChatFeed = { me: string; /** My main photo, for the Me tab. */ photo: string | null; mark: string; samples: boolean; /** My own stickers, to show what we share. */ mine: LifestyleId[]; matches: Match[];
  /** Room requests waiting for my answer, and the ones I sent. */
  incoming: IncomingRequest[]; sent: SentRequest[];
  /** People who tapped Homie on me and wait for my answer, the newest first. */
  asks: HomieAsk[];
  /** How many things are new behind the bell. */
  notices: number; suspended: boolean };

export type Message = { seq: number; id: string; mine: boolean; text: string | null; photo: string | null; at: string };
export const PAGE = 50;
export const MESSAGE_MAX = 2000;

export type ChatProblem = "offline" | "ended" | "too_many" | "signed_out" | "unavailable";
export type SendResult = { ok: true; seq: number; at: string } | { ok: false; problem: ChatProblem };
export type SwipeResult = { result: "saved" | "gone" } | { result: "match"; match: string } | { result: "failed" };

export const REPORT_REASONS = [
  { id: "scam", label: "Asking for money, or a scam" },
  { id: "fake", label: "Fake profile or photos" },
  { id: "harassment", label: "Rude, threatening or sexual" },
  { id: "discrimination", label: "Discrimination or hate" },
  { id: "other", label: "Something else" },
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number]["id"];
export const REPORT_MAX = 500;

export const isId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(value);

/** Words that often come with a rental scam. A gentle reminder shows under the message; nothing is blocked. */
export const mentionsMoney = (text: string) => /\b(deposit|e-?transfers?|interac|wire transfer|western union|moneygram|crypto|bitcoin|gift ?cards?|send (me )?(the )?money)\b/i.test(text);
