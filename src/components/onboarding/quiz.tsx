"use client";

import { Plus } from "lucide-react";
import type { StaticImageData } from "next/image";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { HABITS, type HabitId } from "@/lib/habits";
import { COMMON_LANGUAGES, LANGUAGE_MAX, LANGUAGE_NAMES, MORE_LANGUAGES, type LanguageId } from "@/lib/languages";
import armchair from "../../../designs/04-onboarding/assets/quiz/armchair.png";
import backpack from "../../../designs/04-onboarding/assets/quiz/backpack.png";
import bed from "../../../designs/04-onboarding/assets/quiz/bed.png";
import both from "../../../designs/04-onboarding/assets/quiz/both.png";
import calendar from "../../../designs/04-onboarding/assets/quiz/calendar.png";
import chaiTwo from "../../../designs/04-onboarding/assets/quiz/chai-two.png";
import chai from "../../../designs/04-onboarding/assets/quiz/chai.png";
import clock from "../../../designs/04-onboarding/assets/quiz/clock.png";
import confetti from "../../../designs/04-onboarding/assets/quiz/confetti.png";
import deskAndBackpack from "../../../designs/04-onboarding/assets/quiz/desk-and-backpack.png";
import desk from "../../../designs/04-onboarding/assets/quiz/desk.png";
import dog from "../../../designs/04-onboarding/assets/quiz/dog.png";
import drink from "../../../designs/04-onboarding/assets/quiz/drink.png";
import moon from "../../../designs/04-onboarding/assets/quiz/moon.png";
import noPets from "../../../designs/04-onboarding/assets/quiz/no-pets.png";
import partyHats from "../../../designs/04-onboarding/assets/quiz/party-hats.png";
import paw from "../../../designs/04-onboarding/assets/quiz/paw.png";
import smoke from "../../../designs/04-onboarding/assets/quiz/smoke.png";
import spray from "../../../designs/04-onboarding/assets/quiz/spray.png";
import towels from "../../../designs/04-onboarding/assets/quiz/towels.png";
import water from "../../../designs/04-onboarding/assets/quiz/water.png";
import { Homie } from "./homie";
import { LifestyleQuestion } from "./lifestyle-question";
import css from "./onboarding.module.css";
import { Step, Tick, type StepProps } from "./step";

export const LANGUAGES_TITLE = "Which languages\ndo you speak?";
export const LANGUAGES_HINT = "Pick all that fit.";
export const HABIT_HINT = "Pick one.";
/** How each habit is asked. The answers themselves come from `HABITS`, which the filters use too. */
export const ASK: Record<HabitId, { title: string; art: Record<string, StaticImageData>; /** Only where talking about yourself needs other words. */ say?: Record<string, string>; order?: string[] }> = {
  bedtime: { title: "When do you\ngo to bed?", art: { early: bed, midnight: clock, late: moon, varies: calendar } },
  tidiness: { title: "How tidy are you?", art: { super: spray, enough: towels, relaxed: armchair } },
  guests: { title: "Guests and\nparties at home?", art: { rarely: chai, sometimes: chaiTwo, often: partyHats, hosting: confetti } },
  smoking: { title: "Do you smoke\nor drink?", art: { neither: water, smoke, drink, both } },
  pets: { title: "How about pets?", art: { have: dog, happy: paw, none: noPets }, say: { have: "I have one" } },
  work: { title: "Where do you\nwork or study?", art: { home: desk, out: backpack, mix: deskAndBackpack }, order: ["home", "out", "mix"] },
};
// Every other one, so the homie isn't in the same pose twice in a row.
const FLIPPED: HabitId[] = ["bedtime", "guests", "pets"];
export const habitOptions = (habit: HabitId) => {
  const { art, say, order } = ASK[habit];
  const options = HABITS.find((h) => h.id === habit)!.options.map(({ id, label }) => ({ id: id as string, label: say?.[id] ?? (label as string), art: art[id] }));
  return order ? order.map((id) => options.find((o) => o.id === id)!) : options;
};

type Frame = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem" | "progress" | "label">;

/** One habit, one answer. Skip is there for anyone who would rather not say. */
export function HabitQuestion({ habit, value, onChange, onContinue, ...step }: Frame & { habit: HabitId; value: string | null; onChange: (value: string) => void }) {
  const [early, setEarly] = useState(false);
  return (
    <LifestyleQuestion
      title={ASK[habit].title} hint={HABIT_HINT} steady mode="single" options={habitOptions(habit)} foot={<Homie flip={FLIPPED.includes(habit)} cheer={value} />}
      value={value ? [value] : []} onChange={([picked]) => onChange(picked)}
      required={{ nudge: "Pick one, or skip.", early }} onContinue={() => (value ? onContinue() : setEarly(true))} {...step}
    />
  );
}

export function LanguagesQuestion({ value, onChange, onContinue, ...step }: Frame & { value: LanguageId[]; onChange: (value: LanguageId[]) => void }) {
  const [early, setEarly] = useState(false);
  const [adding, setAdding] = useState(false);
  // Languages from "Add another" stay on show after they are unticked, so nothing vanishes under a finger.
  const [added, setAdded] = useState<LanguageId[]>([]);
  const shown = [...COMMON_LANGUAGES, ...MORE_LANGUAGES.filter((id) => value.includes(id) || added.includes(id))];
  const full = value.length >= LANGUAGE_MAX;
  const toggle = (id: LanguageId) => { if (value.includes(id)) onChange(value.filter((v) => v !== id)); else if (!full) onChange([...value, id]); };
  const most = full ? `That's the most you can pick: ${LANGUAGE_MAX}.` : undefined;
  return (
    <Step
      title={LANGUAGES_TITLE} hint={LANGUAGES_HINT} steady foot={<Homie beside={chaiTwo} cheer={value} />} ready={value.length > 0}
      nudge={early && !value.length ? "Pick at least one, or skip." : most} onContinue={() => (value.length ? onContinue() : setEarly(true))} {...step}
    >
      {({ labelledBy, describedBy }) => (
        <>
          <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className={css.pills}>
            {shown.map((id) => <Pill key={id} id={id} on={value.includes(id)} onToggle={() => toggle(id)} />)}
            <button type="button" onClick={() => setAdding(true)} className="flex min-h-12 items-center justify-center gap-1 rounded-full border border-dashed border-primary px-2 font-sans text-small font-bold xs:gap-2 xs:px-3 xs:text-body tracking-tight text-primary transition duration-fast active:scale-[0.97]">
              <Plus size={20} strokeWidth={2.4} aria-hidden="true" />Add another
            </button>
          </div>
          <BottomSheet open={adding} onClose={() => setAdding(false)} title="More languages" footer={<Button size="lg" full onClick={() => setAdding(false)}>Done</Button>}>
            <div role="group" aria-label="More languages" className={cn(css.pills, "pb-2")}>
              {MORE_LANGUAGES.map((id) => <Pill key={id} id={id} on={value.includes(id)} onToggle={() => { setAdded((all) => (all.includes(id) ? all : [...all, id])); toggle(id); }} />)}
            </div>
            <p role="status" className="text-center text-small font-medium">{most}</p>
          </BottomSheet>
        </>
      )}
    </Step>
  );
}

/** A language to tick. A real checkbox covers the whole pill. */
function Pill({ id, on, onToggle }: { id: LanguageId; on: boolean; onToggle: () => void }) {
  return (
    <label data-on={on || undefined} className={cn(css.pill, "relative flex min-h-12 cursor-pointer items-center justify-between gap-1 rounded-full border pr-2 pl-3 text-small font-bold xs:gap-2 xs:pr-3 xs:pl-4 xs:text-body tracking-tight transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink active:scale-[0.97]", on ? "border-primary bg-surface-soft" : "border-line bg-surface")}>
      <input type="checkbox" value={id} checked={on} onChange={onToggle} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full outline-none" />
      <span className="pointer-events-none min-w-0 truncate">{LANGUAGE_NAMES[id]}</span><Tick on={on} small className="pointer-events-none" />
    </label>
  );
}
