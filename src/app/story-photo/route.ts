import { isId } from "@/lib/chat";
import { getOpenDb } from "@/lib/db";
import { noPhoto, PHOTO_FILE, photoResponse } from "@/lib/photo-response";

/** A photo of a story: `of` is who added it, `v` the file. Storage opens it for visitors too, but only while the story is open to everyone. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams, of = query.get("of") ?? "", name = query.get("v") ?? "";
  if (!isId(of) || !PHOTO_FILE.test(name)) return noPhoto();
  const db = await getOpenDb();
  return "problem" in db ? noPhoto() : photoResponse(db.storyPhotos, `${of}/${name}`, 3600);
}
