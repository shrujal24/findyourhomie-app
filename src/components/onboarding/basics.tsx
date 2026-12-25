"use client";

import { useId, useRef, useState } from "react";
import { DateField, TextField } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { bornProblem, latestBirthday, NAME_MAX, tidy, WORKPLACE_MAX, type Gender, type Occupation } from "@/lib/onboarding/questions";
import backpack from "../../../designs/04-onboarding/assets/quiz/backpack.png";
import confetti from "../../../designs/04-onboarding/assets/quiz/confetti.png";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Step, Tick, type StepProps } from "./step";

type Choice<T extends string> = { id: T; label: string };

export const GENDERS: Choice<Gender>[] = [
  { id: "woman", label: "Woman" },
  { id: "man", label: "Man" },
  { id: "nonbinary", label: "Non-binary" },
  { id: "unsaid", label: "Prefer not to say" },
];
export const OCCUPATIONS: Choice<Occupation>[] = [
  { id: "student", label: "Student" },
  { id: "working", label: "Working" },
  { id: "both", label: "Both" },
  { id: "looking", label: "Looking for work" },
];

// The labels here use the body font, like the words on every onboarding tile.
export const FIELD = "[&>label]:font-sans [&>label]:font-bold";

type Frame = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem">;
type About = { name: string; born: string; gender: Gender | null };
type Work = { occupation: Occupation | null; workplace: string };

/** Name, date of birth and gender. Continue too early marks each gap and goes to the first one. */
export function AboutQuestion({ value, onChange, onContinue, nameHint, ...step }: Frame & { nameHint?: string; value: About; onChange: (value: About) => void }) {
  const form = useRef<HTMLDivElement>(null);
  const id = useId();
  const [tried, setTried] = useState(false);
  const wrong = {
    name: tidy(value.name, NAME_MAX) ? undefined : "Add your first name.",
    born: bornProblem(value.born),
    gender: value.gender ? undefined : "Pick one. \"Prefer not to say\" is fine too.",
  };
  const first = (["name", "born", "gender"] as const).find((key) => wrong[key]);
  const focus = (key: string) => form.current?.querySelector<HTMLElement>(`[data-part=${key}] input`)?.focus();
  const go = () => {
    if (!first) return onContinue();
    setTried(true);
    focus(first);
  };
  return (
    <Step title="Tell us about you" progress={25} ready={!first} onContinue={go} foot={<Homie beside={confetti} cheer={value.gender} />} {...step}>
      {() => (
        <div ref={form} className="grid gap-6">
          <div data-part="name">
            <TextField
              label="First name" className={FIELD} autoComplete="given-name" autoCapitalize="words" enterKeyHint="next" maxLength={NAME_MAX}
              value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} hint={nameHint} error={tried ? wrong.name : undefined}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) focus("born"); }}
            />
          </div>
          <div data-part="born">
            <DateField
              label="Date of birth" className={FIELD} autoComplete="bday" min="1900-01-01" max={latestBirthday()} hint="We only show your age."
              value={value.born} onChange={(born) => onChange({ ...value, born })} error={tried ? wrong.born : undefined}
            />
          </div>
          <div data-part="gender">
            <h2 id={`${id}g`} className="font-sans text-body font-bold">Gender</h2>
            <p className="mb-2 text-small text-ink-soft">Only used for filters, never shown.</p>
            <ChoiceTiles options={GENDERS} value={value.gender} onChange={(gender) => onChange({ ...value, gender })} labelledBy={`${id}g`} describedBy={tried && wrong.gender ? `${id}e` : undefined} />
            {tried && wrong.gender && <p id={`${id}e`} className="mt-2 text-small text-danger">{wrong.gender}</p>}
          </div>
        </div>
      )}
    </Step>
  );
}

/** What someone does, and where if they want to say. */
export function WorkQuestion({ value, onChange, onContinue, ...step }: Frame & { value: Work; onChange: (value: Work) => void }) {
  const [early, setEarly] = useState(false);
  const ready = value.occupation !== null;
  const go = () => (ready ? onContinue() : setEarly(true));
  return (
    <Step title="What do you do?" progress={30} ready={ready} nudge={early && !ready ? "Pick one to continue." : undefined} foot={<Homie beside={backpack} cheer={value.occupation} />} onContinue={go} {...step}>
      {({ labelledBy }) => (
        <div className="grid gap-8">
          <ChoiceTiles tall options={OCCUPATIONS} value={value.occupation} onChange={(occupation) => onChange({ ...value, occupation })} labelledBy={labelledBy} />
          <TextField
            label="School or workplace" optional className={FIELD} autoComplete="organization" enterKeyHint="done" maxLength={WORKPLACE_MAX}
            value={value.workplace} onChange={(e) => onChange({ ...value, workplace: e.target.value })}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.currentTarget.blur(); if (!step.saving) go(); } }}
          />
        </div>
      )}
    </Step>
  );
}

type TilesProps<T extends string> = { options: readonly Choice<T>[]; value: T | null; onChange: (value: T) => void; labelledBy: string; describedBy?: string; tall?: boolean };

/** One answer from a few, in words only. Real radio buttons, like the picture tiles. */
export function ChoiceTiles<T extends string>({ options, value, onChange, labelledBy, describedBy, tall }: TilesProps<T>) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} aria-describedby={describedBy} className={css.choices}>
      {options.map(({ id, label }) => {
        const on = value === id;
        return (
          <label key={id} data-on={on || undefined} className={cn(css.choice, tall && css.tall, "relative flex cursor-pointer items-end rounded-panel border px-3 pb-3 font-bold tracking-tight transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink active:scale-[0.98]", on ? "border-primary bg-surface-soft" : "border-line bg-surface")}>
            <input type="radio" name={labelledBy} value={id} checked={on} onChange={() => onChange(id)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
            <span className="pointer-events-none">{label}</span>
            <Tick on={on} small className="pointer-events-none absolute top-3 right-3" />
          </label>
        );
      })}
    </div>
  );
}
