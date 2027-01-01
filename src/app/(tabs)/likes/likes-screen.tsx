"use client";

import { CloudOff, Hand, MapPin, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { HomiePage } from "@/components/cards/homie-page";
import { OnPhoto } from "@/components/cards/on-photo";
import { SafetySheet } from "@/components/chat/safety-sheet";
import { answeredAsk, askAgain, celebrate, dropHomie, syncChats, useChats } from "@/components/chat/store";
import { PageTrouble } from "@/components/shell/page-trouble";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { swipe, undoSwipe } from "@/lib/chat-actions";
import { cn } from "@/lib/cn";
import { nameAge } from "@/lib/filters";
import { DURATION } from "@/lib/tokens";
import type { Homie } from "@/lib/types";
import { useLast } from "@/lib/use-last";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4";

/** Everyone who tapped Homie on me and is waiting. A yes opens the chat. A no is never announced. */
export function LikesScreen() {
  const { status, asks, mine } = useChats(), toast = useToast();
  const [open, setOpen] = useState<Homie | null>(null), profile = useLast(open);
  const [safety, setSafety] = useState<Homie | null>(null), concern = useLast(safety);
  const [busy, setBusy] = useState<{ id: string; yes: boolean } | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [trying, setTrying] = useState(false);

  async function answer(h: Homie, yes: boolean) {
    if (busy) return;
    setOpen(null);
    setBusy({ id: h.id, yes });
    const result = await swipe(h.id, yes).catch(() => ({ result: "failed" }) as const);
    setBusy(null);
    if (result.result === "failed") return toast({ tone: "error", text: navigator.onLine ? "That didn't save. Please try again." : "You're offline. Check your connection and try again." });
    if (result.result === "match") celebrate({ homie: h, chat: `/chats/${result.match}` });
    // The card slips away first, so the others don't jump up under a finger.
    setLeaving(h.id);
    await new Promise((done) => setTimeout(done, DURATION.fast));
    setLeaving(null);
    answeredAsk(h.id);
    void syncChats();
    if (result.result === "gone") toast({ text: `${h.name} isn't looking any more.` });
    if (result.result === "saved") toast(yes ? { text: `We told ${h.name}. If they say yes too, you can chat.` } : { text: `You passed on ${h.name}. We won't tell them.`, action: { label: "Undo", onClick: () => void bringBack(h) } });
  }
  async function bringBack(h: Homie) {
    if ((await undoSwipe(h.id).catch(() => "failed")) === "failed") return toast({ tone: "error", text: "We couldn't undo that. Check your connection and try again." });
    askAgain(h.id);
    void syncChats();
  }

  const frame = "px-(--gutter) pt-1 pb-6 lg:max-w-240";
  if (status === "loading") return <div role="status" aria-label="Loading" className={frame}><Skeleton className="mb-4 h-6 w-3/4" /><div className={GRID}>{[0, 1, 2, 3].map((i) => <div key={i}><Skeleton className="aspect-[4/5] rounded-card" /><Skeleton className="mt-2 h-12 rounded-full" /></div>)}</div></div>;
  if (status === "visitor") return <div className={frame}><PageTrouble problem="signed_out" what="your likes" /></div>;
  if (status === "failed") return <div className={frame}><EmptyState icon={CloudOff} title="We couldn't load your likes" body="Check your connection and try again." action={<Button variant="secondary" loading={trying} onClick={async () => { setTrying(true); await syncChats(); setTrying(false); }}>Try again</Button>} /></div>;
  return (
    <div className={frame}>
      {asks.length === 0
        ? <EmptyState art={<ClayArt name="chaiTwo" />} title="No likes waiting" body="When someone wants to be your homie, they show up here." action={<Link href="/homies" className={buttonClass()}>Find homies</Link>} />
        : <>
          <p className="mb-4 text-ink-soft">They want to be your homie. Say yes and you can chat.</p>
          <ul className={cn("stagger", GRID)}>
            {asks.map(({ homie: h }) => (
              <li key={h.id} className={cn("min-w-0 transition duration-fast", leaving === h.id && "scale-95 opacity-0")}>
                <article>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-line shadow-card">
                    <OnPhoto homie={h} sizes="(min-width: 1280px) 220px, (min-width: 640px) 33vw, 50vw" className="px-3 pb-3 [--fade:80px]">
                      <h2 className="truncate text-lead leading-tight font-bold">{nameAge(h)}</h2>
                      <p className="mt-1 flex items-center gap-1 text-small"><MapPin size={14} className="shrink-0" aria-hidden="true" /><span className="truncate">{h.area}</span></p>
                    </OnPhoto>
                    <button type="button" onClick={() => setOpen(h)} aria-label={`See ${h.name}'s profile`} className="absolute inset-0 rounded-card focus-visible:-outline-offset-3" />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Button variant="secondary" className="size-12 shrink-0 px-0!" aria-label={`Pass on ${h.name}`} loading={busy?.id === h.id && !busy.yes} disabled={busy !== null} onClick={() => void answer(h, false)}><X size={20} strokeWidth={2.6} aria-hidden="true" /></Button>
                    <Button className="min-w-0 flex-1 px-2!" aria-label={`Say yes to ${h.name}`} loading={busy?.id === h.id && busy.yes} disabled={busy !== null} onClick={() => void answer(h, true)}><span className="flex items-center gap-2"><Hand size={18} aria-hidden="true" className="max-xs:hidden" />Homie</span></Button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </>}
      <HomiePage
        open={open !== null} onClose={() => setOpen(null)} homie={profile} mine={mine}
        safety={profile ? { label: "Block or report", onClick: () => { setSafety(profile); setOpen(null); } } : undefined}
        footer={profile && <>
          <Button size="lg" variant="secondary" className="max-xs:px-6!" icon={<X size={22} strokeWidth={2.6} aria-hidden="true" />} onClick={() => void answer(profile, false)}>Pass</Button>
          <Button variant="yes" size="lg" className="flex-1 max-xs:px-6!" icon={<Hand size={22} aria-hidden="true" />} onClick={() => void answer(profile, true)}>Homie</Button>
        </>}
      />
      <SafetySheet open={safety !== null} onClose={() => setSafety(null)} person={concern ?? { id: "", name: "" }} onGone={() => { if (concern) { answeredAsk(concern.id); dropHomie(concern.id); } }} />
    </div>
  );
}
