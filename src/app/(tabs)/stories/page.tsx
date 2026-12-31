import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageTrouble } from "@/components/shell/page-trouble";
import { ChaiWait } from "@/components/ui/feedback";
import { showSamples } from "@/lib/homies";
import { STORIES } from "@/lib/mock-data";
import { loadStories } from "@/lib/story-feed";
import { StoriesFrame, StoriesScreen } from "./stories-screen";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesPage() {
  return <StoriesFrame><Suspense fallback={<ChaiWait text="Finding stories..." className="min-h-[60dvh]" />}><Feed /></Suspense></StoriesFrame>;
}
/** Fewer real stories than this, and labelled samples follow them. */
const ENOUGH = 4;
async function Feed() {
  await connection();
  const feed = await loadStories();
  if ("problem" in feed) return feed.problem === "unavailable" ? <PageTrouble problem="unavailable" what="stories" /> : <StoriesScreen stories={STORIES} visitor />;
  return <StoriesScreen stories={showSamples() && feed.stories.length < ENOUGH ? [...feed.stories, ...STORIES] : feed.stories} visitor={feed.visitor} />;
}
