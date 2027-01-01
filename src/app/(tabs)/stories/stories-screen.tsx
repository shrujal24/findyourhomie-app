"use client";

import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { StoryCard } from "@/components/cards/story-card";
import { TopBar } from "@/components/shell/top-bar";
import { Button, buttonClass } from "@/components/ui/button";
import { PillChoice } from "@/components/ui/chips";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import type { Story } from "@/lib/types";

export const STORY_GRID = "grid gap-6 px-(--gutter) pt-1 pb-8 md:grid-cols-2 xl:grid-cols-3";

export function StoriesFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar title="Stories" back={{ href: "/me", label: "Me" }}>
        <Link href="/share-story" aria-label="Share a story" className={cn("grid size-12 shrink-0 place-items-center gold-edge rounded-control bg-primary text-on-primary transition duration-fast hover:bg-primary-press active:scale-90")}><Plus size={25} strokeWidth={2.6} aria-hidden="true" /></Link>
      </TopBar>
      {children}
    </>
  );
}

export function StoriesScreen({ stories, visitor }: { stories: Story[]; visitor: boolean }) {
  const [tag, setTag] = useState("");
  const tags = [...new Set(stories.flatMap((s) => s.tags))], shown = tag ? stories.filter((s) => s.tags.includes(tag)) : stories;
  if (stories.length === 0) return <EmptyState art={<ClayArt name="partyHats" />} title="No stories yet" body="Found a great homie or a great home? Yours could be the first." action={<Link href="/share-story" className={buttonClass()}>Share a story</Link>} />;
  return (
    <>
      {tags.length > 1 && <div className="pb-3"><PillChoice oneRow legend="Show stories about" hideLegend options={[{ value: "", label: "All" }, ...tags.map((t) => ({ value: t, label: t }))]} value={tags.includes(tag) ? tag : ""} onChange={setTag} /></div>}
      {shown.length === 0
        ? <EmptyState icon={BookOpen} title="Nothing here yet" body="No stories with that tag." action={<Button onClick={() => setTag("")}>Show all</Button>} />
        : <ul className={STORY_GRID}>{shown.map((s) => <li key={s.id} className="min-w-0 animate-rise"><StoryCard story={s} visitor={visitor} /></li>)}</ul>}
    </>
  );
}
