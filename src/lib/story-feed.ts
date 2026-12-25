import "server-only";
import { getDb, getOpenDb } from "./db";
import { areaOf } from "./places";
import { fileSrc } from "./rooms";
import { STORY_TAGS, type StoryStatus } from "./stories";
import type { Story } from "./types";

type Row = { id: string; title: string; body: string; city: string; tags: string[]; photo: string | null; created_at: string; author_name: string | null; mate_name: string | null; likes: number; liked?: boolean; mine: boolean; status?: StoryStatus };

function toStory(row: Row): Story {
  return {
    id: row.id, title: row.title, body: row.body, city: areaOf(row.city)?.name ?? "", tags: STORY_TAGS.filter((t) => row.tags.includes(t.id)).map((t) => t.label),
    names: [row.author_name ?? "A homie", row.mate_name].filter(Boolean).join(" and "), likes: row.likes, liked: row.liked, mine: row.mine,
    photo: row.photo ? { src: fileSrc("story-photo", row.photo), direct: true, alt: `Photo for ${row.title}` } : undefined,
  };
}

/** Stories anyone may read, with or without an account. `only` asks for one. */
export async function loadStories(only?: string): Promise<{ stories: Story[]; visitor: boolean } | { problem: "not_ready" | "unavailable" }> {
  const db = await getOpenDb();
  if ("problem" in db) return { problem: db.problem! };
  const { data, error } = await db.rpc("shown_stories", { only_one: only ?? null });
  if (error) { console.error("stories: not loaded", error.code); return { problem: "unavailable" }; }
  return { stories: (data as Row[]).map(toStory), visitor: !db.userId };
}

export type MyStory = Story & { status: StoryStatus; mate: string | null; author: string };
export async function loadMyStories(): Promise<MyStory[] | { problem: string }> {
  const db = await getDb();
  if ("problem" in db) return { problem: db.problem! };
  const { data, error } = await db.rpc("my_stories");
  if (error) { console.error("stories: mine were not loaded", error.code); return { problem: "unavailable" }; }
  return (data as Row[]).map((row) => ({ ...toStory(row), status: row.status!, mate: row.mate_name, author: row.author_name ?? "A homie" }));
}

