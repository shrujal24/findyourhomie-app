import { getDb } from "@/lib/db";
import { noPhoto, PHOTO_FILE, photoResponse } from "@/lib/photo-response";

/**
 * Someone else's main photo: `of` is the person, `v` the file. Asked for as you, and the database only allows the main photo of
 * people in your deck and your matches. Kept for an hour at most, so someone who leaves the deck doesn't linger on other phones.
 */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams, of = query.get("of") ?? "", name = query.get("v") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(of) || !PHOTO_FILE.test(name)) return noPhoto();
  const db = await getDb();
  return "problem" in db ? noPhoto() : photoResponse(db.photos, `${of}/${name}`, 3600);
}
