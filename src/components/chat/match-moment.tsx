"use client";

import { MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { HomiePulse } from "@/components/launch/homie-pulse";
import { Confetti } from "@/components/onboarding/confetti";
import { offerPush } from "@/components/pwa/push";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { LifestyleChips } from "@/components/ui/chips";
import { seeMatch } from "@/lib/chat-actions";
import { compare } from "@/lib/filters";
import type { LifestyleId } from "@/lib/lifestyle";
import { useLast } from "@/lib/use-last";
import house from "../../../designs/05-forest/assets/clay/house.png";
import keys from "../../../designs/05-forest/assets/clay/key.png";
import partyHats from "../../../designs/05-forest/assets/clay/party-hats.png";
import { celebrate, sawMatch, useChats, type Celebration } from "./store";

type Props = {
  /** What to celebrate. null closes it. */
  moment: Celebration | null;
  me: { photo?: string; lifestyle?: LifestyleId[] };
  onClose: () => void;
};

/**
 * The happiest screen in the app: a match, or a room request with a yes. The two people meet, our logo beats once
 * between them, and confetti lands. It fills a phone, and is a card on larger screens.
 */
export function MatchMoment({ moment, me, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = moment !== null, shown = useLast(moment);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) { dialog?.showModal(); dialog?.querySelector("h2")?.focus(); }
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  // Closes it if the page is hidden or removed while it is up.
  useEffect(() => { const dialog = ref.current; return () => dialog?.close(); }, []);

  if (!shown) return <dialog ref={ref} aria-label="A match" className="moment" />;
  const { homie, chat, room } = shown, shared = room ? [] : compare(homie.lifestyle, me.lifestyle).shared;
  return (
    <dialog ref={ref} aria-labelledby="its-a-match" className="moment" onClose={() => { if (open) onClose(); }}>
      <div key={chat} className="mx-auto flex min-h-full max-w-105 flex-col px-(--gutter) pt-[max(24px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] text-center">
        <div className="my-auto flex flex-col items-center py-6">
          <div className="moment-party relative isolate my-12 flex justify-center">
            <Confetti />
            <span className="flex animate-meet-left rounded-full bg-surface p-1 shadow-card"><Avatar person={{ name: "", photo: me.photo ? { src: me.photo, direct: true } : undefined }} size={112} /></span>
            <span className="-ml-6 flex animate-meet-right rounded-full bg-surface p-1 shadow-card"><Avatar person={homie} size={112} /></span>
            <span className="absolute inset-x-0 -bottom-6 mx-auto w-fit rounded-full bg-surface p-1 shadow-sticker"><HomiePulse size={48} tone="light" quick /></span>
          </div>
          <h2 id="its-a-match" tabIndex={-1} className="animate-lift text-hero font-bold tracking-tight outline-none">{room ? "It's a yes" : "It's a match"}<span className="text-accent">.</span></h2>
          <p className="mt-3 text-lead text-balance break-words">
            {!room ? `You and ${homie.name} both said yes. Say hi while it's fresh.`
              : room.mine ? `You and ${homie.name} can chat about ${room.title} now. Say hi and pick a time to visit.`
              : `${homie.name} said yes about ${room.title}. Say hi and ask when you can see it.`}
          </p>
          {shared.length > 0 && <LifestyleChips ids={shared} shared size="sm" max={3} className="mt-6 justify-center" />}
        </div>
        <div aria-hidden="true" className="mb-4 flex justify-center [@media(max-height:700px)]:hidden">
          {room ? <><Image src={house} alt="" loading="eager" sizes="112px" className="w-28 animate-land" /><Image src={keys} alt="" loading="eager" sizes="72px" className="-ml-3 w-18 origin-top animate-swing self-end" /></>
            : <Image src={partyHats} alt="" loading="eager" sizes="72px" className="w-16 animate-land" />}
        </div>
        <Link href={chat} onClick={onClose} className={buttonClass({ size: "lg", full: true })}><MessageCircle size={22} aria-hidden="true" />Send a message</Link>
        <Button variant="ghost" full className="mt-2" onClick={onClose}>{room ? "Later" : "Keep swiping"}</Button>
      </div>
    </dialog>
  );
}

const CALM_MS = 1000;
const PLACES = ["/homies", "/rooms", "/chats", "/likes", "/stories", "/me"];

/** Celebrates on whichever tab I'm on: what I just did, and what someone else said yes to while I was away. */
export function Moments() {
  const { moment, matches, photo, mine } = useChats(), pathname = usePathname();
  const waiting = !moment && PLACES.includes(pathname) ? matches.find((m) => !m.seen) : undefined;
  const touching = useRef(false), touched = useRef(0);
  useEffect(() => {
    const down = () => { touching.current = true; }, up = () => { touching.current = false; touched.current = Date.now(); };
    addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, []);
  // Never while a finger is down or something is open, and not right after a tap, so it can't slip under the next one. The opening animation counts as busy too.
  useEffect(() => {
    if (!waiting) return;
    let timer = setTimeout(function show() {
      if (touching.current || Date.now() - touched.current < CALM_MS || document.documentElement.dataset.launch !== undefined || document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea")) { timer = setTimeout(show, 400); return; }
      celebrate({ homie: waiting.homie, chat: `/chats/${waiting.id}`, room: waiting.room });
      sawMatch(waiting.id);
      void seeMatch(waiting.id).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per match: the rest is only read when it fires.
  }, [waiting?.id]);
  return <MatchMoment moment={moment} me={{ photo: photo ?? undefined, lifestyle: mine }} onClose={() => { celebrate(null); offerPush(); }} />;
}
