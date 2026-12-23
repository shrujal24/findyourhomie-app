"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { saveAbout, saveFood, saveIntent, saveWork } from "@/lib/onboarding/actions";
import { SAVE_PROBLEMS, type Answers, type SaveProblem } from "@/lib/onboarding/questions";
import { AboutQuestion, WorkQuestion } from "./basics";
import { useDraft } from "./drafts";
import { FoodQuestion } from "./food";
import { IntentQuestion } from "./intent";
import css from "./onboarding.module.css";
import { useSave } from "./use-save";

// Joins each question to its saved answer, the save on our server, and the questions before and after it.

const PATHS = { intent: "/onboarding", about: "/onboarding/about", work: "/onboarding/work", food: "/onboarding/food", after: "/onboarding/next", home: "/homies" };
type Props = { owner: string; saved: Answers };

const explain = (problem?: SaveProblem) => problem && { message: SAVE_PROBLEMS[problem], action: problem === "signed_out" ? { href: "/log-in", label: "Log in" } : undefined };

export function IntentStep({ owner, saved }: Props) {
  const router = useRouter();
  const intent = useDraft(owner, "intent", saved.intent);
  const save = useSave(PATHS.about);
  const [early, setEarly] = useState(false);
  return (
    <IntentQuestion
      value={intent.value} onChange={(value) => { intent.set(value); save.clear(); }} early={early} saving={save.saving} problem={explain(save.problem)}
      onBack={() => router.push(PATHS.home)}
      onContinue={() => (intent.value ? save.run(() => saveIntent(intent.value)) : setEarly(true))}
    />
  );
}

export function AboutStep({ owner, saved }: Props) {
  const router = useRouter();
  const name = useDraft(owner, "name", saved.name);
  const born = useDraft(owner, "born", saved.born);
  const gender = useDraft(owner, "gender", saved.gender);
  const save = useSave(PATHS.work);
  const value = { name: name.value ?? "", born: born.value ?? "", gender: gender.value };
  return (
    <AboutQuestion
      value={value} saving={save.saving} problem={explain(save.problem)}
      onChange={(next) => { name.set(next.name); born.set(next.born); gender.set(next.gender); save.clear(); }}
      onBack={() => router.push(PATHS.intent)}
      onSkip={() => { name.drop(); born.drop(); gender.drop(); router.push(PATHS.work); }}
      onContinue={() => save.run(() => saveAbout(value.name, value.born, value.gender))}
    />
  );
}

export function WorkStep({ owner, saved }: Props) {
  const router = useRouter();
  const occupation = useDraft(owner, "occupation", saved.occupation);
  const workplace = useDraft(owner, "workplace", saved.workplace);
  const save = useSave(PATHS.food);
  const value = { occupation: occupation.value, workplace: workplace.value ?? "" };
  return (
    <WorkQuestion
      value={value} saving={save.saving} problem={explain(save.problem)}
      onChange={(next) => { occupation.set(next.occupation); workplace.set(next.workplace); save.clear(); }}
      onBack={() => router.push(PATHS.about)}
      onSkip={() => { occupation.drop(); workplace.drop(); router.push(PATHS.food); }}
      onContinue={() => save.run(() => saveWork(value.occupation, value.workplace))}
    />
  );
}

export function FoodStep({ owner, saved }: Props) {
  const router = useRouter();
  const food = useDraft(owner, "food", saved.food);
  const save = useSave(PATHS.after);
  const picked = food.value ?? [];
  return (
    <FoodQuestion
      value={picked} onChange={(value) => { food.set(value); save.clear(); }} saving={save.saving} problem={explain(save.problem)}
      onBack={() => router.push(PATHS.work)}
      // Skip saves nothing, and forgets picks that were never saved. What was saved before stays.
      onSkip={() => { food.drop(); router.push(PATHS.after); }}
      onContinue={() => save.run(() => saveFood(picked))}
    />
  );
}

/** Answers couldn't be read. We never show an empty question here: it would look like they had been lost. */
export function LoadFailed() {
  const router = useRouter();
  const [trying, start] = useTransition();
  return (
    <main className="mx-auto grid min-h-svh max-w-sm place-content-center px-(--gutter) text-center">
      <h1 className="text-heading font-bold">We couldn&apos;t load your answers</h1>
      <p className="mt-2 mb-6">They&apos;re safe. Check your connection and try again.</p>
      <Button size="lg" loading={trying} onClick={() => start(() => router.refresh())}>Try again</Button>
    </main>
  );
}

/** Same places and heights as a question, so nothing moves when it arrives. */
export function StepSkeleton({ kind }: { kind: "cards" | "tiles" | "about" | "work" }) {
  const field = <div><Skeleton className="mb-2 h-6 w-28" /><Skeleton className="h-14 rounded-field" /></div>;
  const choices = <div className={css.choices}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className={`rounded-panel ${css.choice} ${kind === "work" ? css.tall : ""}`} />)}</div>;
  return (
    <div role="status" aria-label="Loading" className={`mx-auto flex w-full max-w-[30rem] flex-col px-(--gutter) ${css.step}`}>
      <div className="flex h-11 items-center"><Skeleton className="h-2 w-full rounded-full" /></div>
      <div className={css.question}><Skeleton className="h-10 w-4/5" />{(kind === "cards" || kind === "tiles") && <Skeleton className="mt-3 h-6 w-1/2" />}</div>
      {kind === "cards" && <div className="grid gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-panel" />)}</div>}
      {kind === "tiles" && <div className={css.tiles}>{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className={`rounded-panel ${css.tile}`} />)}</div>}
      {kind === "about" && <div className="grid gap-6">{field}{field}{choices}</div>}
      {kind === "work" && <div className="grid gap-8">{choices}{field}</div>}
      <Skeleton className="mt-auto h-14 rounded-full" />
    </div>
  );
}
