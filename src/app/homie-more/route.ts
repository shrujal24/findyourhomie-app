import { call } from "@/lib/call";
import { isId } from "@/lib/chat";

const HEADERS = { "Cache-Control": "private, no-store" };
type More = { photos: string[]; sunday: string | null; roommate: string | null; meal: string | null };

/** Someone's other photos and the lines they wrote, for people who may already see them. */
export async function GET(request: Request) {
  const of = new URL(request.url).searchParams.get("of");
  if (!isId(of)) return Response.json(null, { status: 404, headers: HEADERS });
  const answer = await call("homie_more", { target: of });
  if ("problem" in answer) return Response.json(null, { status: 503, headers: HEADERS });
  const more = answer.data as More | null;
  return Response.json(more && { photos: more.photos.map((p) => `/homie-photo?of=${of}&v=${p.split("/")[1]}`), prompts: { sunday: more.sunday, roommate: more.roommate, meal: more.meal } }, { headers: HEADERS });
}
