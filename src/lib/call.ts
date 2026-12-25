import "server-only";
import type { ChatProblem } from "./chat";
import { getDb, type Db } from "./db";

export type Answer = { data: unknown } | { problem: ChatProblem };

/** Runs one of our database functions as the signed-in person, who can only do what the function allows. */
export async function call(name: string, args: Record<string, unknown> = {}): Promise<Answer> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem === "unavailable" ? "unavailable" : "signed_out" };
  return run(db, name, args);
}
export async function run(db: Db, name: string, args: Record<string, unknown>): Promise<Answer> {
  const { data, error } = await db.rpc(name, args);
  if (!error) return { data };
  if (error.code === "P0002") return { problem: "ended" };
  if (error.code === "54000") return { problem: "too_many" };
  // The kind of error only, never what was sent.
  console.error(`database: ${name} failed`, error.code);
  return { problem: "unavailable" };
}
export const done = async (name: string, args: Record<string, unknown> = {}) => !("problem" in (await call(name, args)));

const PHOTO_MAX = 1_000_000;
/** The photo in a form, if it really is a JPEG small enough to keep. */
export async function jpegIn(form: FormData): Promise<Uint8Array | null> {
  const file = form.get("photo");
  if (!(file instanceof Blob) || file.size > PHOTO_MAX) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Every JPEG starts with these three bytes, whatever the browser called the file.
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? bytes : null;
}
