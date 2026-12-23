"use client";

import { Plus } from "lucide-react";
import { useAppState } from "@/components/shell/app-state";
import { StoryCard } from "@/components/cards/story-card";
import { TopBar } from "@/components/shell/top-bar";
import { AddButton } from "@/components/ui/button";
import { STORIES } from "@/lib/mock-data";

export function StoriesScreen() {
  const { openPost } = useAppState();
  return (
    <>
      <TopBar title="Stories">
        <AddButton label="Share a story" onClick={openPost} className="lg:hidden"><Plus size={25} strokeWidth={2.6} aria-hidden="true" /></AddButton>
      </TopBar>
      <ul className="grid gap-6 px-(--gutter) pt-1 pb-8 md:grid-cols-2 xl:grid-cols-3">
        {STORIES.map((s) => <li key={s.id} className="min-w-0 animate-rise"><StoryCard story={s} /></li>)}
      </ul>
    </>
  );
}
