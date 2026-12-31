"use server";

import { revalidatePath } from "next/cache";
import { call, done, jpegIn, run } from "./call";
import { isId } from "./chat";
import { getDb } from "./db";
import { pushAfter } from "./push";
import { tidy } from "./onboarding/questions";
import { STORY_TAGS, STORY_TITLE, storyProblems, storyText, TAG_MAX, type PostStoryResult, type StoryDraft } from "./stories";

const refresh = () => { revalidatePath("/stories"); revalidatePath("/me/stories"); };

/** Posts a story. `form` holds the photo, if there is one. The id comes from the phone, so sending twice posts once. */
export async function postStory(given: StoryDraft, form: FormData): Promise<PostStoryResult> {
  const { id, title, body, city, tags, homie } = given ?? {};
  if (!isId(id) || Object.values(storyProblems({ title, body, city })).some(Boolean) || (homie !== null && !isId(homie)) || !Array.isArray(tags) || tags.length > TAG_MAX || !tags.every((t) => STORY_TAGS.some((k) => k.id === t))) return "failed";
  const db = await getDb();
  if ("problem" in db) return db.problem === "unavailable" ? "failed" : "signed_out";
  let picture: string | null = null;
  if (form.has("photo")) {
    const bytes = await jpegIn(form);
    if (!bytes) return "failed";
    picture = `${db.userId}/${id}.jpg`;
    const { error } = await db.storyPhotos.upload(picture, bytes, { contentType: "image/jpeg" });
    if (error && !/exists|duplicate/i.test(error.message)) { console.error("stories: a photo was not stored", error.name); return "failed"; }
  }
  const answer = await run(db, "post_story", { new_id: id, heading: tidy(title, STORY_TITLE.max), words: storyText(body), place: city, labels: tags, picture, homie });
  const result = "problem" in answer ? "failed" : (answer.data as PostStoryResult);
  if (result === "sent") { refresh(); if (homie) pushAfter("news"); } else if (picture && result !== "failed") await db.storyPhotos.remove([picture]);
  return result;
}
export async function likeStory(target: unknown, likes: unknown) { return isId(target) && typeof likes === "boolean" && done("like_story", { target, likes }); }
async function change(name: string, args: Record<string, unknown>) {
  if (!isId(args.target)) return false;
  const answer = await call(name, args);
  if ("problem" in answer || !answer.data) return false;
  refresh();
  return true;
}
export async function answerStory(target: unknown, yes: unknown) { 
  const ok = typeof yes === "boolean" && (await change("answer_story", { target, yes }));
  if (ok && yes) pushAfter("news");
  return ok;
}
export async function untagStory(target: unknown) { return change("untag_story", { target }); }
export async function deleteStory(target: unknown) {
  const db = await getDb();
  if ("problem" in db || !isId(target)) return false;
  const answer = await run(db, "delete_story", { target });
  if ("problem" in answer || typeof answer.data !== "string") return false;
  if (answer.data) await db.storyPhotos.remove([answer.data]);
  refresh();
  return true;
}
