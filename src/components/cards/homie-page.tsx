"use client";

import { ArrowLeft, Briefcase, CalendarDays, Flag, MapPin, Utensils, Wallet } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { LifestyleChips } from "@/components/ui/chips";
import { useBackCloses } from "@/components/ui/use-back-closes";
import { compare, money, nameAge } from "@/lib/filters";
import { FOOD, LIFESTYLE, type LifestyleId } from "@/lib/lifestyle";
import type { Homie } from "@/lib/types";
import { HabitList } from "./habit-list";
import { SampleTag, Verified } from "./homie-cards";
import { HomieMore, type More } from "./homie-more";
import { MatchScore } from "./match-score";
import { OnPhoto } from "./on-photo";

type Props = {
  open: boolean;
  onClose: () => void;
  homie?: Homie | null;
  mine?: LifestyleId[];
  /** The flag in the corner. Left out for made-up people. */
  safety?: { label: string; onClick: () => void };
  /** Their other photos and lines, if we have them already. */
  more?: More;
  /** Buttons that stay at the bottom. */
  footer?: ReactNode;
};

const ROUND = "grid size-12 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-float transition duration-fast active:scale-90";

/**
 * Someone's whole profile, filling the screen. It opens over the page it came from, so it is there at once, nothing has to
 * load, and going back lands on the same card. Built on <dialog> for its focus trap and Escape key.
 */
export function HomiePage({ open, onClose, homie, mine, more, safety, footer }: Props) {
  const ref = useRef<HTMLDialogElement>(null), top = useRef<HTMLDivElement>(null), title = useId();
  useBackCloses(open, onClose);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) { dialog.showModal(); top.current?.scrollTo(0, 0); dialog.querySelector("h2")?.focus({ preventScroll: true }); }
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // Closes it if the page behind is hidden or removed.
  useEffect(() => { const dialog = ref.current; return () => dialog?.close(); }, []);

  return (
    <dialog ref={ref} aria-labelledby={title} className="full-page" onClose={(e) => { if (e.target === e.currentTarget && open) onClose(); }}>
      {homie && <>
        <div ref={top} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-300 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12 lg:p-6">
            <div className="relative h-[56dvh] max-h-140 min-h-80 lg:sticky lg:top-6 lg:h-[calc(100dvh-10rem)] lg:max-h-190 lg:self-start lg:overflow-hidden lg:rounded-card lg:shadow-card">
              <OnPhoto homie={homie} sizes="(min-width: 1024px) 540px, 100vw" className="px-6 pb-6 [--fade:128px]">
                <h2 id={title} tabIndex={-1} className="flex items-center gap-2 text-display font-bold outline-none"><span className="truncate">{nameAge(homie)}</span>{homie.verified && <Verified />}</h2>
                <div className="flex items-end justify-between gap-3">
                <div className="min-w-0">
                  {/* A real person's own lines are further down, all of them. */}
                  {homie.sample && homie.headline && <p className="mt-1 text-pretty">{homie.headline}</p>}
                  <p className="mt-1 flex items-start gap-1 text-body"><MapPin size={18} className="mt-1 shrink-0" aria-hidden="true" />{homie.area}</p>
                </div>
                {homie.match !== null && <MatchScore value={homie.match} />}
                </div>
              </OnPhoto>
              <div className="absolute inset-x-4 top-[max(16px,env(safe-area-inset-top))] flex items-center gap-3">
                <button type="button" aria-label="Back" onClick={onClose} className={ROUND}><ArrowLeft size={22} aria-hidden="true" /></button>
                {homie.sample && <SampleTag />}
                {safety && <button type="button" aria-label={safety.label} onClick={safety.onClick} className={`${ROUND} ml-auto`}><Flag size={20} aria-hidden="true" /></button>}
              </div>
            </div>
            <div className="min-w-0 pb-8 lg:pb-0">
              <Strip homie={homie} />
              <About homie={homie} mine={mine} more={more} />
            </div>
          </div>
        </div>
        {footer && <div className="shrink-0 border-t border-line bg-surface px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"><div className="mx-auto flex max-w-120 gap-3">{footer}</div></div>}
      </>}
    </dialog>
  );
}

/** Three facts at a glance. Whatever they haven't said is left out, and food stands in for a missing job. */
function Strip({ homie }: { homie: Homie }) {
  const [job, place] = homie.role?.split(", ") ?? [], food = homie.lifestyle.find((id) => FOOD.includes(id));
  const facts = [
    homie.budget && { icon: Wallet, main: `${money(homie.budget[0])} to ${money(homie.budget[1])}`, small: "Budget a month" },
    homie.moveIn && { icon: CalendarDays, main: homie.moveIn, small: "Move-in" },
    job ? { icon: Briefcase, main: job, small: place ? place[0].toUpperCase() + place.slice(1) : "Work or study" } : food && { icon: Utensils, main: LIFESTYLE[food].label, small: "Food" },
  ].filter((f) => !!f);
  if (facts.length === 0) return null;
  return (
    <ul className="flex divide-x divide-line border-b border-line bg-surface py-4 lg:rounded-card lg:border-0 lg:shadow-card">
      {facts.map(({ icon: Icon, main, small }) => (
        <li key={small} className="flex min-w-0 flex-1 flex-col items-center px-2 text-center">
          <Icon size={22} className="mb-1 text-primary" aria-hidden="true" />
          <span className="font-display text-small leading-tight font-semibold break-words">{main}</span>
          <span className="mt-1 text-caption text-ink-soft">{small}</span>
        </li>
      ))}
    </ul>
  );
}

function About({ homie, mine, more }: { homie: Homie; mine?: LifestyleId[]; more?: More }) {
  const { shared, different } = compare(homie.lifestyle, mine);
  return (
    <div className="space-y-8 px-6 pt-6 lg:px-0">
      {shared.length > 0 && (
        <section className="rounded-card border-2 border-accent bg-surface p-4">
          <h3 className="mb-3 text-lead font-semibold">Where you match</h3>
          <LifestyleChips ids={shared} shared size="sm" />
        </section>
      )}
      {homie.bio && homie.bio !== homie.headline && <section><h3 className="mb-2 text-title font-semibold">About {homie.name}</h3><p className="leading-relaxed">{homie.bio}</p></section>}
      {different.length > 0 && <section><h3 className="mb-3 text-title font-semibold">Lifestyle</h3><LifestyleChips ids={different} size="sm" tilted={false} /></section>}
      <HabitList people={[homie.habits]} chips={homie.lifestyle} />
      {!homie.sample && <HomieMore key={homie.id} homie={homie} given={more} />}
      {homie.lifestyle.length === 0 && !homie.bio && <p className="text-ink-soft">{homie.name} hasn&apos;t shared how they live yet.</p>}
    </div>
  );
}
