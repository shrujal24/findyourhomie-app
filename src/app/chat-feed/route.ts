import { loadChatFeed } from "@/lib/chats";
import { getDb } from "@/lib/db";

const HEADERS = { "Cache-Control": "private, no-store" };

/** Matches, last messages and unread counts, for the Chats tab and the badges. The app asks every few seconds while it is on screen. */
export async function GET(request: Request) {
  const db = await getDb();
  // Looking around without an account is normal, so it isn't an error.
  if ("problem" in db) return db.problem === "unavailable" ? Response.json({ problem: "unavailable" }, { status: 503, headers: HEADERS }) : Response.json({ visitor: true }, { headers: HEADERS });
  const feed = await loadChatFeed(db, new URL(request.url).searchParams.get("mark"));
  return feed ? Response.json(feed, { headers: HEADERS }) : Response.json({ problem: "unavailable" }, { status: 503, headers: HEADERS });
}
