import { getDb } from "@/lib/db";
import { noPhoto, PHOTO_FILE, photoResponse } from "@/lib/photo-response";

/**
 * One of your own profile photos: `v` is its file name. The storage is private and page scripts can't read the session, so the browser asks us
 * and we ask Supabase as you. The address carries the photo's name, so a new photo is never confused with a kept copy.
 */
export async function GET(request: Request) {
  const db = await getDb();
  const name = new URL(request.url).searchParams.get("v") ?? "";
  // Only ever from your own folder, and storage checks that again.
  return "problem" in db || !PHOTO_FILE.test(name) ? noPhoto() : photoResponse(db.photos, `${db.userId}/${name}`, 86_400);
}
