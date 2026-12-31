"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { Photo } from "@/components/ui/photo";
import { ShareButton } from "@/components/ui/share-button";
import { useToast } from "@/components/ui/toast";
import { answerStory, deleteStory, untagStory } from "@/lib/story-actions";
import type { MyStory } from "@/lib/story-feed";
import { useLast } from "@/lib/use-last";

/** What's happening with a story, for whoever is reading. */
function state({ status, mine, mate, author }: MyStory) {
  if (status === "hidden") return "We took this down because it didn't follow our guidelines.";
  if (mine) return status === "shown" ? "Live, for everyone to read" : status === "waiting" ? `Waiting for ${mate ?? "your homie"} to say it's OK` : `${mate ?? "Your homie"} would rather not share this one`;
  return status === "shown" ? `Shared by ${author}, and you're tagged` : status === "waiting" ? `${author} would like to share this, and names you` : "You said no, so nobody sees it";
}

export function MyStories({ stories }: { stories: MyStory[] }) {
  const router = useRouter(), toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [gone, setGone] = useState<string[]>([]);
  const [asking, setAsking] = useState<MyStory | null>(null);
  const shown = useLast(asking), list = stories.filter((s) => !gone.includes(s.id));

  async function run(key: string, act: () => Promise<boolean>, text: string, leaves?: string) {
    setBusy(key);
    const ok = await act().catch(() => false);
    setBusy(null);
    if (!ok) return toast({ tone: "error", text: "That didn't save. Check your connection and try again." });
    if (leaves) setGone((g) => [...g, leaves]);
    setAsking(null);
    toast({ text });
    router.refresh();
  }

  const share = <Link href="/share-story" className={buttonClass()}>Share a story</Link>;
  if (list.length === 0) return <EmptyState art={<ClayArt name="partyHats" />} title="No stories yet" body="Stories you share, or that name you, show up here." action={share} />;
  return (
    <>
      <ul className="stagger space-y-4">
        {list.map((s) => (
          <li key={s.id} className="rounded-card bg-surface p-4 shadow-card">
            <p className="mb-2 text-small font-semibold text-primary">{state(s)}</p>
            <div className="flex gap-4">
              <div className="min-w-0 flex-1"><h2 className="text-lead leading-snug font-semibold break-words">{s.title}</h2><p className="mt-1 leading-relaxed break-words whitespace-pre-line">{s.body}</p></div>
              {s.photo && <Photo alwaysFill photo={s.photo} alt={s.photo.alt} sizes="96px" className="size-24 shrink-0 rounded-panel" fallback={null} />}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {!s.mine && s.status === "waiting" && <><Button variant="secondary" className="flex-1" loading={busy === `no${s.id}`} disabled={busy !== null} onClick={() => void run(`no${s.id}`, () => answerStory(s.id, false), "OK, it stays private.")}>No thanks</Button><Button className="flex-1" loading={busy === `yes${s.id}`} disabled={busy !== null} onClick={() => void run(`yes${s.id}`, () => answerStory(s.id, true), "Shared. Thank you both!")}>OK to share</Button></>}
              {s.status === "shown" && <ShareButton path={`/s/${s.id}`} title={s.title} className={buttonClass({ variant: "secondary" })}>Share</ShareButton>}
              {!s.mine && s.status === "shown" && <Button variant="ghost" loading={busy === s.id} disabled={busy !== null} onClick={() => void run(s.id, () => untagStory(s.id), "Your name is off that story.", s.id)}>Remove my name</Button>}
              {s.mine && <Button variant="ghost" onClick={() => setAsking(s)}>Delete</Button>}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-6 text-center">{share}</div>
      <BottomSheet open={asking !== null} onClose={() => setAsking(null)} title="Delete this story?" footer={<div className="flex gap-3"><Button variant="secondary" className="flex-1" onClick={() => setAsking(null)}>Keep it</Button><Button className="flex-1" loading={busy !== null} onClick={() => { if (shown) void run(shown.id, () => deleteStory(shown.id), "Story deleted.", shown.id); }}>Delete</Button></div>}>
        <p>“{shown?.title}” and its likes go for good.</p>
      </BottomSheet>
    </>
  );
}
