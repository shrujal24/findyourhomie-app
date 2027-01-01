import { call } from "@/lib/call";
import type { Notice, NoticeKind } from "@/lib/notices";

const HEADERS = { "Cache-Control": "private, no-store" };
type Row = { id: number; kind: NoticeKind; seen: boolean; created_at: string; who_name: string | null; room: string | null; room_title: string | null; story: string | null; story_title: string | null; match_id: string | null };

/** My notifications, the newest first. Asked for each time the page is opened. */
export async function GET() {
  const answer = await call("my_notices", { likes: true });
  if ("problem" in answer) return Response.json({ problem: answer.problem }, { status: answer.problem === "signed_out" ? 401 : 503, headers: HEADERS });
  const notices = (answer.data as Row[]).map((r): Notice => ({
    id: r.id, kind: r.kind, seen: r.seen, at: r.created_at, who: r.who_name, chat: r.match_id,
    room: r.room ? { id: r.room, title: r.room_title! } : null, story: r.story ? { id: r.story, title: r.story_title! } : null,
  }));
  return Response.json(notices, { headers: HEADERS });
}
