import { getDb } from "@/lib/db";

/**
 * Your own profile photo. The storage is private and page scripts can't read the session, so the browser asks us
 * and we ask Supabase as you. The address carries the photo's name, so a new photo is never confused with a kept copy.
 */
export async function GET() {
  const none = new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  const db = await getDb();
  if ("problem" in db) return none;
  const { data } = await db.from("profiles").select("photo").eq("user_id", db.userId).maybeSingle();
  if (!data?.photo) return none;
  const file = await db.photos.download(data.photo);
  if (file.error) {
    console.error("photo: could not be opened", file.error.name);
    return none;
  }
  return new Response(file.data, { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400" } });
}
