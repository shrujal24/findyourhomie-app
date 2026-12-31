"use client";

import { Flag, Heart, Quote } from "lucide-react";
import { useState } from "react";
import { ReportThing } from "@/components/chat/report-form";
import { Avatar } from "@/components/ui/avatar";
import { Photo } from "@/components/ui/photo";
import { ShareButton } from "@/components/ui/share-button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { likeStory } from "@/lib/story-actions";
import type { Story } from "@/lib/types";
import { SampleTag } from "./homie-cards";

/** `visitor` has no account, so their heart only counts on this screen. */
export function StoryCard({ story, visitor = false }: { story: Story; visitor?: boolean }) {
  const toast = useToast();
  const was = story.liked ?? false;
  const [liked, setLiked] = useState(was);
  const [known, setKnown] = useState(was);
  if (was !== known) { setKnown(was); setLiked(was); }
  const [report, setReport] = useState(false);

  async function like() {
    const next = !liked;
    if (visitor && !story.sample) return toast({ text: "Sign up to like stories." });
    setLiked(next);
    if (story.sample || (await likeStory(story.id, next).catch(() => false))) return;
    setLiked(!next);
    toast({ tone: "error", text: navigator.onLine ? "That didn't save. Please try again." : "You're offline, so that didn't save." });
  }

  const round = "grid size-11 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-surface-soft active:scale-90";
  return (
    <article className="flex h-full flex-col rounded-card bg-surface p-2 shadow-card">
      <div className="relative">
        {story.photo
          ? <Photo photo={story.photo} alt={story.photo.alt} sizes="(min-width: 768px) 400px, 100vw" className="aspect-[5/4] rounded-panel" fallback={<div className="size-full bg-sage" />} />
          : <div className="flex items-end rounded-panel bg-surface-soft px-4 pt-6 pb-3 text-primary"><Quote size={32} strokeWidth={1.75} aria-hidden="true" /></div>}
        {story.sample && <SampleTag className="absolute top-2.5 left-2.5" />}
      </div>
      <div className="flex flex-1 flex-col px-2 pt-4 pb-1">
        <div className="flex items-center gap-2">
          {story.people && <span className="flex -space-x-2">{story.people.map((h) => <Avatar key={h.id} person={h} size={34} className="border-2 border-surface" />)}</span>}
          <p className="min-w-0 truncate text-small text-ink-soft">{story.names}, {story.city}</p>
        </div>
        <h2 className="mt-2 text-title leading-snug font-semibold break-words">{story.title}</h2>
        <p className="mt-2 leading-relaxed break-words whitespace-pre-line">{story.body}</p>
        <div className="mt-auto pt-3">
          {story.tags.length > 0 && <ul className="flex flex-wrap gap-2">{story.tags.map((t) => <li key={t} className="rounded-full bg-surface-soft px-3 py-1 text-small font-medium">{t}</li>)}</ul>}
          <div className="mt-1 flex items-center justify-between">
            <button type="button" aria-pressed={liked} aria-label={`Like ${story.title}`} onClick={() => void like()} className="-ml-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 font-semibold tabular-nums transition active:scale-90">
              <Heart size={22} className={cn("transition", liked && "animate-beat fill-accent")} aria-hidden="true" />
              {story.likes + Number(liked) - Number(was)}
            </button>
            {!story.sample && <span className="flex">{!visitor && !story.mine && <button type="button" aria-label={`Report ${story.title}`} onClick={() => setReport(true)} className={round}><Flag size={19} aria-hidden="true" /></button>}<ShareButton path={`/s/${story.id}`} title={story.title} className={round} /></span>}
          </div>
        </div>
      </div>
      {!story.sample && <ReportThing what="story" id={story.id} open={report} onClose={() => setReport(false)} />}
    </article>
  );
}
