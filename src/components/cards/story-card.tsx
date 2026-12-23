"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { homieById } from "@/lib/mock-data";
import type { Story } from "@/lib/types";

export function StoryCard({ story }: { story: Story }) {
  const [liked, setLiked] = useState(false);
  const pair = story.homieIds.map(homieById);
  return (
    <article className="flex h-full flex-col rounded-card bg-surface p-2 shadow-card">
      <Photo photo={story.photo} alt={story.photo.alt} sizes="(min-width: 768px) 400px, 100vw" className="aspect-[5/4] rounded-panel" fallback={<div className="size-full bg-mint" />} />
      <div className="flex flex-1 flex-col px-2 pt-4 pb-1">
        <div className="flex items-center gap-2">
          <span className="flex -space-x-2">{pair.map((h) => <Avatar key={h.id} person={h} size={34} className="border-2 border-surface" />)}</span>
          <p className="min-w-0 truncate text-small text-ink-soft">{pair[0].name} and {pair[1].name}, {story.city}</p>
        </div>
        <h2 className="mt-2 text-title leading-snug font-semibold">{story.title}</h2>
        <p className="mt-2 leading-relaxed">{story.body}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <ul className="flex flex-wrap gap-2">
            {story.tags.map((t) => <li key={t} className="rounded-full bg-surface-warm px-3 py-1 text-small font-medium">{t}</li>)}
          </ul>
          <button type="button" aria-pressed={liked} aria-label={`Like ${story.title}`} onClick={() => setLiked(!liked)} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 font-semibold tabular-nums transition active:scale-90">
            <Heart size={22} className={cn("transition", liked && "fill-accent text-accent")} aria-hidden="true" />
            {story.likes + (liked ? 1 : 0)}
          </button>
        </div>
      </div>
    </article>
  );
}
