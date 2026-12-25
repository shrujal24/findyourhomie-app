import { isId } from "@/lib/chat";
import { loadMessages } from "@/lib/chats";
import { getDb } from "@/lib/db";

const HEADERS = { "Cache-Control": "private, no-store" };
const refuse = (problem: string, status: number) => Response.json({ problem }, { status, headers: HEADERS });

/** Messages in one of my chats: the newest page, those `after` a number, or those `before` one. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams, match = query.get("in");
  const number = (name: string) => (/^\d{1,15}$/.test(query.get(name) ?? "") ? Number(query.get(name)) : undefined);
  if (!isId(match)) return refuse("ended", 410);
  const db = await getDb();
  if ("problem" in db) return refuse(db.problem!, db.problem === "unavailable" ? 503 : 401);
  const messages = await loadMessages(db, match, { after: number("after"), before: number("before") });
  return messages === "ended" ? refuse("ended", 410) : messages ? Response.json(messages, { headers: HEADERS }) : refuse("unavailable", 503);
}
