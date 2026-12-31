"use client";

import { Camera, Eye, Pencil } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { SampleTag } from "@/components/cards/homie-cards";
import type { More } from "@/components/cards/homie-more";
import { HomiePage } from "@/components/cards/homie-page";
import { NoticeBell, ON_PHOTO } from "@/components/shell/notice-bell";
import { buttonClass } from "@/components/ui/button";
import { Nobody } from "@/components/ui/nobody";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import type { Homie, HomieLook } from "@/lib/types";
import { useLast } from "@/lib/use-last";

type Props = {
  title: string;
  lines: string[];
  photo?: string;
  /** Me as other people see me, for the eye button. Left out until there is a name to show. */
  seen?: Homie;
  more?: More;
  /** The made-up person visitors see. */
  sample?: HomieLook;
  children: ReactNode;
};

/** The top of Me: my main photo across the screen, with who I am on a sheet that overlaps it. */
export function ProfileFront({ title, lines, photo, seen, more, sample, children }: Props) {
  const [looking, setLooking] = useState(false), shown = useLast(looking && seen ? seen : null);
  return (
    <>
      <Front
        label={sample ? "Sample profile" : "Profile preview"}
        picture={<Photo alwaysFill photo={photo ? { src: photo, direct: true, focus: "50% 25%" } : undefined} alt="" sizes="(min-width: 768px) 480px, 100vw" className="size-full" fallback={sample ? <HomieArt look={sample} className="size-full" /> : <Nobody name={seen?.name} high />} />}
        corners={<>
          {seen && <button type="button" aria-label="See my profile as others do" onClick={() => setLooking(true)} className={ON_PHOTO}><Eye size={21} aria-hidden="true" /></button>}
          {sample && <SampleTag />}
          <span className="ml-auto flex gap-2">
            {!sample && <Link href="/onboarding/photo?from=me" aria-label="My photos" className={ON_PHOTO}><Camera size={21} aria-hidden="true" /></Link>}
            <span className="md:hidden"><NoticeBell onPhoto /></span>
          </span>
        </>}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 truncate py-1 text-heading font-bold">{title}</h2>
          {!sample && <Link href="/me/profile" aria-label="Edit my answers" className="grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-sticker transition duration-fast active:scale-90 md:bg-surface-soft md:shadow-none"><Pencil size={20} aria-hidden="true" /></Link>}
        </div>
        {/* Room for two lines, so the page doesn't move when the words arrive. */}
        <div className="min-h-12">{lines.map((line) => <p key={line} className="truncate text-ink-soft">{line}</p>)}</div>
        {children}
      </Front>
      <HomiePage open={looking} onClose={() => setLooking(false)} homie={shown} mine={[]} more={more} footer={<div className="w-full text-center"><p className="mb-2 text-small text-ink-soft">This is what other people see.</p><Link href="/me/profile" className={buttonClass({ full: true })}>Edit profile</Link></div>} />
    </>
  );
}

/** The shape alone, shared with the placeholder so both are exactly as tall. */
export function Front({ label, picture, corners, busy, children }: { label: string; picture: ReactNode; corners?: ReactNode; busy?: boolean; children: ReactNode }) {
  return (
    <section aria-label={label} aria-busy={busy} className="md:overflow-hidden md:rounded-card md:bg-surface md:shadow-card">
      <div className="relative h-[48svh] max-h-110 min-h-72 md:aspect-4/5 md:h-auto md:max-h-none">
        <div className="absolute inset-0">{picture}</div>
        <div className="absolute inset-x-4 top-[max(12px,env(safe-area-inset-top))] flex items-center gap-2">{corners}</div>
      </div>
      <div className={cn("relative -mt-8 rounded-t-card bg-canvas px-(--gutter) pt-6 md:bg-surface md:px-6 md:pb-4")}>{children}</div>
    </section>
  );
}
