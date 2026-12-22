"use client";

import { Heart, Plus } from "lucide-react";
import { useState } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { Fab } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { homieById, STORIES } from "@/lib/mock-data";
import type { Story } from "@/lib/types";

export function StoriesScreen() {
  const { openPost } = useAppState();
  return (
    <>
      <TopBar title="Stories" />
      <ul className="grid gap-5 px-(--gutter) pt-1 pb-24 md:grid-cols-2 lg:pb-8 xl:grid-cols-3">
        {STORIES.map((s) => <li key={s.id} className="min-w-0 animate-rise"><StoryCard story={s} /></li>)}
      </ul>
      <Fab label="Post something" onClick={openPost}><Plus size={28} strokeWidth={2.6} aria-hidden="true" /></Fab>
    </>
  );
}

function StoryCard({ story }: { story: Story }) {
  const [liked, setLiked] = useState(false);
  const pair = story.homieIds.map(homieById);
  return (
    <article className="flex h-full flex-col rounded-card bg-surface p-2.5 shadow-card">
      <div className="grid h-44 grid-cols-2 gap-1.5 overflow-hidden rounded-panel">
        {pair.map((h) => <HomieArt key={h.id} look={h.look} crop="face" className="size-full" />)}
      </div>
      <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-1.5">
        <h2 className="text-[21px] leading-snug font-semibold">{story.title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{pair[0].name} and {pair[1].name}, {story.city}</p>
        <p className="mt-2.5 leading-relaxed">{story.body}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <ul className="flex flex-wrap gap-1.5">
            {story.tags.map((t) => <li key={t} className="rounded-full bg-surface-warm px-3 py-1 text-sm font-medium">{t}</li>)}
          </ul>
          <button type="button" aria-pressed={liked} aria-label={`Like ${story.title}`} onClick={() => setLiked(!liked)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 font-semibold tabular-nums transition active:scale-90">
            <Heart size={22} className={cn("transition", liked && "fill-accent text-accent")} aria-hidden="true" />
            {story.likes + (liked ? 1 : 0)}
          </button>
        </div>
      </div>
    </article>
  );
}
