"use client";

import { ArrowLeft, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import { Tree } from "@/components/welcome/shapes";
import { cn } from "@/lib/cn";
import skyline from "../../../designs/02-account/FYH-auth-v5/assets/toronto-skyline.svg";
import css from "./onboarding.module.css";

type StepProps = {
  title: string;
  hint: string;
  /** How far along this step is, and where the bar was before it. From 0 to 1. */
  progress: { from: number; to: number };
  back: string;
  next: string;
  /** Shows Skip. Leave it out for a question we can't do without. */
  skip?: boolean;
  ready: boolean;
  /** What to say when Continue is tapped too early. */
  nudge: string;
  /** A pale Toronto between the answers and the button, on screens tall enough to spare it. */
  skyline?: boolean;
  children: ReactNode;
};

// On phones the answers and the button reach a little past the words, so the words inside line up with the heading.
const WIDE = "-mx-1 xs:-mx-3 md:mx-0";

/** The frame around every onboarding question: progress on top, one question, Continue within reach of a thumb. */
export function Step({ title, hint, progress, back, next, skip = false, ready, nudge, skyline: city = false, children }: StepProps) {
  const router = useRouter();
  const [early, setEarly] = useState(false);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[30.5rem] flex-col px-(--gutter) md:justify-center md:py-8">
      <header className="flex items-center gap-3 pt-[calc(env(safe-area-inset-top)+12px)] md:pt-0">
        <Link href={back} aria-label="Back" className="-ml-3 grid size-11 shrink-0 place-items-center rounded-full transition active:scale-90"><ArrowLeft size={26} aria-hidden="true" /></Link>
        <div role="progressbar" aria-label="Your profile" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.to * 100)} className="h-2 flex-1 overflow-hidden rounded-full bg-mint/60">
          <div className={cn("size-full rounded-full bg-primary", css.progress)} style={{ "--from": progress.from, "--to": progress.to } as CSSProperties} />
        </div>
        {skip && <Link href={next} className="-mr-3 grid min-h-11 place-items-center rounded-full px-3 font-display font-semibold text-primary-press">Skip</Link>}
      </header>

      <main className="flex flex-1 flex-col md:flex-none">
        <div className="mt-8 mb-8 animate-lift [@media(max-height:760px)]:mt-4 [@media(max-height:760px)]:mb-4">
          <h1 className="text-[clamp(1.75rem,9vw,2.25rem)] leading-[1.1] font-bold tracking-tight whitespace-nowrap">{title}</h1>
          <p className="mt-2 text-body">{hint}</p>
        </div>
        <div className={WIDE}>{children}</div>
        {city && <City />}
        {/* Stays in reach on short screens, where the answers scroll behind it. */}
        <div className={cn("sticky bottom-0 z-1 mt-auto bg-linear-to-t from-canvas from-80% to-transparent pt-3 pb-[max(16px,env(safe-area-inset-bottom))] md:static md:bg-none", WIDE)}>
          <p role="status" className="mb-1 min-h-5 text-center text-small font-medium">{early && !ready && nudge}</p>
          <button
            type="button"
            aria-disabled={!ready || undefined}
            onClick={() => (ready ? router.push(next) : setEarly(true))}
            className={cn(buttonClass({ variant: "raised", size: "lg", full: true }), "active:duration-instant", !ready && "opacity-45")}
          >
            Continue
          </button>
        </div>
      </main>
    </div>
  );
}

function City() {
  return (
    <div aria-hidden="true" className={cn("relative -mb-4 min-h-28 flex-1 md:hidden [@media(max-height:760px)]:hidden", css.city)}>
      <Tree className="bottom-0 left-0 h-20 text-mint" />
      <Tree className="bottom-0 left-[17%] h-12 text-mint" />
      <Image src={skyline} alt="" loading="eager" className="absolute right-0 bottom-0 h-auto w-3/4" />
    </div>
  );
}

/** The mark on an answer: an empty ring, or a teal tick. Never colour alone. */
export function Tick({ on, className }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors", on ? "border-primary bg-primary text-on-primary" : "border-ink bg-surface", className)}>
      {on && <Check size={17} strokeWidth={3.5} className="animate-tick" />}
    </span>
  );
}
