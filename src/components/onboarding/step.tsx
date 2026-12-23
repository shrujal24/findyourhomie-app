"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Land, Sky } from "@/components/account/scene";
import { SubmitButton } from "@/components/account/parts";
import { cn } from "@/lib/cn";
import css from "./onboarding.module.css";

const IDLE = { loading: false, finished: false };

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
  /** Toronto in the space under the answers, on screens tall enough to spare it. */
  skyline?: boolean;
  /** A picture above the question on phones, and beside it from 900px. */
  art?: ReactNode;
  children: ReactNode;
};

/** The frame around every onboarding question: progress on top, one question, Continue within reach of a thumb. */
export function Step({ title, hint, progress, back, next, skip = false, ready, nudge, skyline = false, art, children }: StepProps) {
  const router = useRouter();
  const [early, setEarly] = useState(false);
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <div className="absolute inset-0 -z-10"><Sky /></div>
      {skyline && <div className="absolute inset-x-0 bottom-0 -z-10 h-56 opacity-60 [@media(max-height:760px)]:hidden"><Land /></div>}

      <header className={cn("mx-auto flex w-full items-center gap-3 px-(--gutter) pt-[calc(env(safe-area-inset-top)+12px)] md:pt-8", art ? "max-w-[30.5rem] split:max-w-5xl" : "max-w-[30.5rem]")}>
        <Link href={back} aria-label="Back" className="-ml-3 grid size-11 shrink-0 place-items-center rounded-full text-primary-press transition active:scale-90"><ArrowLeft size={24} aria-hidden="true" /></Link>
        <div role="progressbar" aria-label="Your profile" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.to * 100)} className="h-2 flex-1 overflow-hidden rounded-full bg-mint/60">
          <div className={cn("size-full rounded-full bg-primary", css.progress)} style={{ "--from": progress.from, "--to": progress.to } as CSSProperties} />
        </div>
        {skip && <Link href={next} className="-mr-3 grid min-h-11 place-items-center rounded-full px-3 font-display font-semibold text-primary-press">Skip</Link>}
      </header>

      <main className={cn("mx-auto flex w-full flex-1 flex-col px-(--gutter)", art ? "max-w-[30.5rem] split:grid split:max-w-5xl split:grid-cols-2 split:items-center split:gap-12" : "max-w-[30.5rem] md:pt-8")}>
        {art}
        <div className={cn("flex flex-1 flex-col", art ? "split:flex-none" : "md:flex-none")}>
          <div className={cn("animate-lift", art ? "mt-4 mb-4 split:mt-0 split:mb-6" : "mt-6 mb-6")}>
            <h1 className="text-[clamp(1.75rem,8.6vw,2.25rem)] leading-[1.1] font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-ink-soft">{hint}</p>
          </div>
          {children}
          {/* Stays in reach on short screens, where the answers scroll behind it. */}
          <div className="sticky bottom-0 z-1 -mx-(--gutter) mt-auto bg-linear-to-t from-canvas from-80% to-transparent px-(--gutter) pt-4 pb-[max(16px,env(safe-area-inset-bottom))] md:static md:mx-0 md:mt-4 md:bg-none md:px-0 [@media(min-height:761px)]:bg-none">
            <p role="status" className="mb-1 min-h-5 text-center text-small font-medium">{early && !ready && nudge}</p>
            {/* The backing keeps the skyline from showing through while the button is faded. */}
            <div className="rounded-full bg-canvas"><SubmitButton auth={IDLE} blocked={!ready} onClick={() => (ready ? router.push(next) : setEarly(true))}>Continue</SubmitButton></div>
          </div>
        </div>
      </main>
    </div>
  );
}

/** The mark on an answer: an empty ring, or a teal tick. Never colour alone. */
export function Tick({ on, className }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors", on ? "border-primary bg-primary text-on-primary" : "border-line-strong bg-surface", className)}>
      {on && <Check size={17} strokeWidth={3.5} className="animate-tick" />}
    </span>
  );
}
