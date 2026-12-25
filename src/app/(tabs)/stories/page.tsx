import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageTrouble } from "@/components/shell/page-trouble";
import { RoomCardSkeleton } from "@/components/ui/feedback";
import { showSamples } from "@/lib/homies";
import { STORIES } from "@/lib/mock-data";
import { loadStories } from "@/lib/story-feed";
import { STORY_GRID, StoriesFrame, StoriesScreen } from "./stories-screen";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesPage() {
  return <StoriesFrame><Suspense fallback={<div className={STORY_GRID}>{[0, 1, 2].map((i) => <RoomCardSkeleton key={i} />)}</div>}><Feed /></Suspense></StoriesFrame>;
}
/** Fewer real stories than this, and labelled samples follow them. */
const ENOUGH = 4;
async function Feed() {
  await connection();
  const feed = await loadStories();
  if ("problem" in feed) return feed.problem === "unavailable" ? <PageTrouble problem="unavailable" what="stories" /> : <StoriesScreen stories={STORIES} visitor />;
  return <StoriesScreen stories={showSamples() && feed.stories.length < ENOUGH ? [...feed.stories, ...STORIES] : feed.stories} visitor={feed.visitor} />;
}
