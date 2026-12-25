import { isId } from "@/lib/chat";
import { getDb } from "@/lib/db";
import { noPhoto, PHOTO_FILE, photoResponse } from "@/lib/photo-response";

/** A photo sent in a chat: match / sender / file. Asked for as you, so storage only opens it for the two people in an open chat. */
export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get("of") ?? "", [match, sender, file, ...rest] = path.split("/");
  if (!isId(match) || !isId(sender) || !PHOTO_FILE.test(file ?? "") || rest.length) return noPhoto();
  const db = await getDb();
  return "problem" in db ? noPhoto() : photoResponse(db.chatPhotos, path, 3600);
}
