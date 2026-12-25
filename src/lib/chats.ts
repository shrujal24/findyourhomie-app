import "server-only";
import type { ChatFeed, Message } from "./chat";
import type { Db } from "./db";
import { livingFrom, showSamples, toHomie, type Row } from "./homies";
import { traitsOf } from "./matching";
import { loadAnswers } from "./onboarding/answers";

type MatchRow = Row & { match_id: string; matched_at: string; seen: boolean; last_body: string | null; last_photo: boolean; last_mine: boolean | null; last_at: string | null; unread: number };
type MessageRow = { seq: number; id: string; mine: boolean; body: string | null; photo: string | null; sent_at: string };

/** My matches, or `same` when nothing has changed since `mark`. null when they couldn't be read. */
export async function loadChatFeed(db: Db, mark: string | null): Promise<ChatFeed | { same: true } | null> {
  // Asked every few seconds, so a failure isn't retried here: the next ask is the retry.
  const pulse = await db.rpc("chat_pulse").retry(false);
  if (pulse.error) return failed("the pulse", pulse.error.code);
  const { fresh, unread, mark: latest } = pulse.data as { fresh: number; unread: number; mark: string };
  const now = `${latest}-${fresh}-${unread}`;
  if (now === mark) return { same: true };
  const [rows, mine] = await Promise.all([db.rpc("my_matches").retry(false), loadAnswers(db)]);
  if (rows.error) return failed("matches", rows.error.code);
  if ("problem" in mine) return null;
  const me = livingFrom(mine.answers);
  return {
    me: db.userId, mark: now, samples: showSamples(), mine: traitsOf(me),
    matches: (rows.data as MatchRow[]).map((row) => ({
      id: row.match_id, at: row.matched_at, seen: row.seen, homie: toHomie(row, me).homie, unread: row.unread,
      last: row.last_at ? { text: row.last_body ?? "", photo: row.last_photo, mine: Boolean(row.last_mine), at: row.last_at } : null,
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
