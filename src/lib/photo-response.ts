import "server-only";
import type { Db } from "./db";

export const PHOTO_FILE = /^[0-9a-f-]{36}\.jpg$/;
export const noPhoto = () => new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });

/** A private photo, opened as the signed-in person, so storage decides whether they may see it. `seconds` is how long their own browser keeps it. */
export async function photoResponse(bucket: Db["photos"], path: string, seconds: number) {
  // Supabase keeps its own copy of a photo for up to an hour, and would hand it out even after an unmatch or a block. A new
  // value each time skips that copy, so it checks who may see the photo on every request.
  const file = await bucket.download(path, { cacheNonce: crypto.randomUUID() });
  if (file.error) {
    console.error("photo: could not be opened", file.error.name);
    return noPhoto();
  }
  return new Response(file.data, { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": `private, max-age=${seconds}` } });
}
