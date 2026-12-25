"use client";

import { MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Confetti } from "@/components/onboarding/confetti";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { LifestyleChips } from "@/components/ui/chips";
import { compare } from "@/lib/filters";
import type { LifestyleId } from "@/lib/lifestyle";
import type { Homie } from "@/lib/types";
import partyHats from "../../../designs/04-onboarding/assets/quiz/party-hats.png";

type Props = {
  /** Who I matched with. null closes it. */
  homie: Homie | null;
  /** Where "Send a message" goes. */
  chat: string;
  me: { photo?: string; lifestyle?: LifestyleId[] };
  onClose: () => void;
};

/** The happiest screen in the app: both people said yes. It fills a phone, and is a card on larger screens. */
export function MatchMoment({ homie, chat, me, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = homie !== null;
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) { dialog?.showModal(); dialog?.querySelector("h2")?.focus(); }
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  // Closes it if the page is hidden or removed while it is up.
  useEffect(() => { const dialog = ref.current; return () => dialog?.close(); }, []);

  const shared = homie ? compare(homie.lifestyle, me.lifestyle).shared : [];
  return (
    <dialog ref={ref} aria-labelledby="its-a-match" className="moment" onClose={() => { if (open) onClose(); }}>
      {homie && (
        <div className="mx-auto flex min-h-full max-w-105 flex-col px-(--gutter) pt-[max(24px,env(safe-area-inset-top))] pb-[max(24px,env(safe-area-inset-bottom))] text-center">
          <div className="my-auto flex flex-col items-center py-6">
            <div className="relative isolate my-12 flex justify-center">
              <Confetti />
              <span className="flex animate-lift rounded-full bg-surface p-1 shadow-card"><Avatar person={{ name: "Me", photo: me.photo ? { src: me.photo, direct: true } : undefined }} size={112} /></span>
              <span className="-ml-6 flex animate-lift rounded-full bg-surface p-1 shadow-card"><Avatar person={homie} size={112} /></span>
            </div>
            <h2 id="its-a-match" tabIndex={-1} className="animate-lift text-hero font-bold tracking-tight outline-none">It&apos;s a match<span className="text-accent-text">.</span></h2>
            <p className="mt-3 text-lead">You and {homie.name} both said yes. Say hi while it&apos;s fresh.</p>
            {shared.length > 0 && <LifestyleChips ids={shared} shared size="sm" max={3} className="mt-6 justify-center" />}
          </div>
          <Image src={partyHats} alt="" loading="eager" sizes="72px" className="mx-auto mb-4 w-16 [@media(max-height:700px)]:hidden" />
          <Link href={chat} onClick={onClose} className={buttonClass({ size: "lg", full: true })}><MessageCircle size={22} aria-hidden="true" />Send a message</Link>
          <Button variant="ghost" full className="mt-2" onClick={onClose}>Keep swiping</Button>
        </div>
      )}
    </dialog>
  );
}
