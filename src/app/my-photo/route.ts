import { getDb } from "@/lib/db";

/**
 * One of your own profile photos: `v` is its file name. The storage is private and page scripts can't read the session, so the browser asks us
 * and we ask Supabase as you. The address carries the photo's name, so a new photo is never confused with a kept copy.
 */
export async function GET(request: Request) {
  const none = new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const db = await getDb();
  if ("problem" in db) return none;
  const name = new URL(request.url).searchParams.get("v") ?? "";
  // Only ever from your own folder, and storage checks that again.
  if (!/^[0-9a-f-]{36}\.jpg$/.test(name)) return none;
  const file = await db.photos.download(`${db.userId}/${name}`);
  if (file.error) {
    console.error("photo: could not be opened", file.error.name);
    return none;
  }
  return new Response(file.data, { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400" } });
}
