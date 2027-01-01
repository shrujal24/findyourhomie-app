import "server-only";
import type { ChatFeed, Message } from "./chat";
import type { Db } from "./db";
import { livingFrom, showSamples, toHomie, type Row } from "./homies";
import { traitsOf } from "./matching";
import { loadAnswers } from "./onboarding/answers";
import { toRoom, type RoomRow } from "./room-view";

type MatchRow = Row & { match_id: string; matched_at: string; seen: boolean; last_body: string | null; last_photo: boolean; last_mine: boolean | null; last_at: string | null; unread: number; room_id: string | null; room_title: string | null; room_price: number | null; room_mine: boolean | null };
type AskedRow = Row & { request_id: string; room_id: string; room_title: string; note: string | null; asked_at: string };
type SentRow = { request_id: string; status: "pending" | "accepted" | "closed"; asked_at: string; match_id: string | null; room: RoomRow };
type AskRow = Row & { asked_at: string };
type Pulse = { /** Missing until the script for homie requests has run. */ homies?: string; fresh: number; unread: number; requests: number; notices: number; suspended: boolean; mark: string };

const HOURS_TO_ANSWER = 48;
const until = (asked: string) => ({ until: new Date(Date.parse(asked) + HOURS_TO_ANSWER * 3_600_000).toISOString() });
type MessageRow = { seq: number; id: string; mine: boolean; body: string | null; photo: string | null; sent_at: string };

/** My matches, or `same` when nothing has changed since `mark`. null when they couldn't be read. */
export async function loadChatFeed(db: Db, mark: string | null): Promise<ChatFeed | { same: true } | null> {
  // Asked every few seconds, so a failure isn't retried here: the next ask is the retry.
  const pulse = await db.rpc("chat_pulse").retry(false);
  if (pulse.error) return failed("the pulse", pulse.error.code);
  const { fresh, unread, requests, homies, notices, suspended, mark: latest } = pulse.data as Pulse;
  const now = [latest, fresh, unread, requests, homies, notices, suspended].join("-");
  if (now === mark) return { same: true };
  const [asks, rows, asked, sent, mine] = await Promise.all([homies === undefined ? { data: [], error: null } : db.rpc("homie_requests").retry(false), db.rpc("my_matches").retry(false), db.rpc("incoming_requests").retry(false), db.rpc("sent_requests").retry(false), loadAnswers(db)]);
  const wrong = asks.error ?? rows.error ?? asked.error ?? sent.error;
  if (wrong) return failed("matches and requests", wrong.code);
  if ("problem" in mine) return null;
  const me = livingFrom(mine.answers);
  return {
    me: db.userId, photo: mine.answers.photos[0] ?? null, mark: now, samples: showSamples(), mine: traitsOf(me), notices, suspended,
    asks: (asks.data as AskRow[]).map((row) => ({ homie: toHomie(row, me).homie, at: row.asked_at })),
    incoming: (asked.data as AskedRow[]).map((row) => ({ id: row.request_id, homie: toHomie(row, me).homie, roomId: row.room_id, listing: row.room_title, note: row.note, time: until(row.asked_at) })),
    sent: (sent.data as SentRow[]).map((row) => ({ id: row.request_id, room: toRoom(row.room, me), status: row.status, time: until(row.asked_at), chat: row.match_id })),
    matches: (rows.data as MatchRow[]).map((row) => ({
      id: row.match_id, at: row.matched_at, seen: row.seen, homie: toHomie(row, me).homie, unread: row.unread,
      last: row.last_at ? { text: row.last_body ?? "", photo: row.last_photo, mine: Boolean(row.last_mine), at: row.last_at } : null,
      room: row.room_id ? { id: row.room_id, title: row.room_title!, price: row.room_price!, mine: Boolean(row.room_mine) } : undefined,
    })),
  };
}
function failed(what: string, code: string) {
  console.error(`chats: ${what} could not be read`, code);
  return null;
}

/** One page of a chat. "ended" also covers a chat that was never mine. */
export async function loadMessages(db: Db, match: string, place: { after?: number; before?: number }): Promise<Message[] | "ended" | null> {
  const { data, error } = await db.rpc("chat_messages", { match, after: place.after ?? null, before: place.before ?? null }).retry(false);
  if (error?.code === "P0002") return "ended";
  if (error) return failed("messages", error.code);
  return (data as MessageRow[]).map(({ seq, id, mine, body, photo, sent_at }) => ({ seq, id, mine, text: body, photo: photo && `/chat-photo?of=${photo}`, at: sent_at }));
}
