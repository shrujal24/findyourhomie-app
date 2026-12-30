"use client";

import { ArrowLeft, Check } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { FormError } from "@/components/account/parts";
import { buttonClass, Dots } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { DURATION, EASE } from "@/lib/tokens";
import css from "./onboarding.module.css";

export type StepProps = {
  title: string;
  hint?: string;
  /** How far through onboarding this question is, from 0 to 100. Left out when changing one answer later. */
  progress?: number;
  onBack: () => void;
  /** Shows Skip. Leave it out for a question we can't do without. */
  onSkip?: () => void;
  onContinue: () => void;
  /** False fades Continue until there is an answer. Tapping it then shows `nudge`. */
  ready?: boolean;
  nudge?: string;
  saving?: boolean;
  problem?: { message: string; action?: { href: string; label: string } };
  /** Keeps room for a second line of the title, so the answers sit in the same place on every question like it. */
  steady?: boolean;
  /** Lets the answers and the button reach a little past the words on phones. */
  wide?: boolean;
  /** Other words for Continue. */
  label?: string;
  /** A quieter choice under Continue. */
  later?: { label: string; onClick: () => void };
  /** What the bar measures, for screen readers. */
  bar?: string;
  /** Decoration resting on Continue. It only gets space that nothing else needs. */
  foot?: ReactNode;
};

/** The frame around every onboarding question: progress on top, one question, Continue at the foot. */
export function Step({ title, hint, progress, onBack, onSkip, onContinue, ready = true, nudge, saving = false, problem, wide = false, steady = false, label: words, later, foot, bar: measures, children }: StepProps & { children: (ids: { labelledBy: string; describedBy?: string }) => ReactNode }) {
  const id = useId(), label = words ?? "Continue";
  const ids = { labelledBy: `${id}q`, describedBy: hint && `${id}h` };
  const reach = wide && "-mx-1 xs:-mx-3 md:mx-0";
  const go = (action?: () => void) => () => { if (!saving) action?.(); };
  return (
    <main className={cn("mx-auto flex w-full max-w-[30rem] flex-col px-(--gutter)", css.step)}>
      <header className="flex items-center gap-3">
        <button type="button" aria-label="Back" onClick={go(onBack)} className="flex size-11 shrink-0 items-center rounded-full transition active:scale-95"><ArrowLeft size={28} strokeWidth={2.2} aria-hidden="true" /></button>
        {progress === undefined ? <span className="flex-1" /> : <Progress value={progress} label={measures} />}
        {onSkip && <button type="button" onClick={go(onSkip)} className="min-h-11 min-w-11 rounded-full text-right font-display font-semibold transition active:scale-95">Skip</button>}
      </header>
      <div className={cn(css.question, steady && css.steady)}>
        <Heading id={ids.labelledBy} title={title} />
        {hint && <p id={ids.describedBy} className="mt-3 text-lead text-balance">{hint}</p>}
      </div>
      <div className={cn(reach)}>{children(ids)}</div>
      <div className={cn(css.perch, reach)}>{foot}</div>
      <footer className={cn(reach)}>
        <button
          type="button"
          aria-busy={saving || undefined}
          aria-disabled={!ready || saving || undefined}
          onClick={go(onContinue)}
          className={cn(buttonClass({ size: "lg", full: true }), "relative ease-spring active:duration-instant", !ready && "opacity-45")}
        >
          <span className={cn(saving && "opacity-0")}>{label}</span>
          {saving && <span className="absolute"><Dots /></span>}
        </button>
        {later && <button type="button" onClick={go(later.onClick)} className="mx-auto mt-2 flex min-h-11 items-center rounded-full px-4 font-display font-semibold text-primary transition active:scale-95">{later.label}</button>}
        <p role="status" className={cn("text-center text-small font-medium", nudge && "mt-2")}>{saving ? <span className="sr-only">Saving</span> : nudge}</p>
        <FormError message={problem?.message} action={problem?.action} />
      </footer>
    </main>
  );
}

/** A question. A line break in the title is kept, and each line gets the larger size when it is short enough. */
export function Heading({ id, title }: { id?: string; title: string }) {
  const longest = Math.max(...title.split("\n").map((line) => line.length));
  return <h1 id={id} className={cn("leading-[1.08] font-bold tracking-tight whitespace-pre-line", longest > 18 ? "text-[clamp(1.75rem,9vw,2.25rem)]" : "text-[clamp(1.875rem,10.1vw,2.5rem)]")}>{title}</h1>;
}

// Where the bar last stood, so the next question can carry on from there, forwards or back.
const bar = { at: 0 };

export function Progress({ value, label = "Onboarding" }: { value: number; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const to = value - 100;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) ref.current?.animate([{ transform: `translateX(${bar.at - 100}%)` }, { transform: `translateX(${to}%)` }], { duration: DURATION.slow, easing: EASE.out });
    bar.at = value;
  }, [value]);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-line">
      <div ref={ref} className="flex size-full justify-end rounded-full bg-primary" style={{ transform: `translateX(${value - 100}%)` }}><span className="h-full w-3 rounded-full bg-accent" /></div>
    </div>
  );
}

/** The mark on an answer: an empty ring, or a green tick. Never colour alone. */
export function Tick({ on, small = false, className }: { on: boolean; small?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-full border-2 transition-colors", small ? "size-5.5" : "size-7", on ? "border-primary bg-primary text-on-primary" : small ? "border-ink-soft bg-surface" : "border-ink bg-surface", className)}>
      {on && <Check size={small ? 14 : 17} strokeWidth={3.5} className="animate-tick" />}
    </span>
  );
}
