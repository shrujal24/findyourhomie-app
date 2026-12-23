"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { saveFood, saveIntent } from "@/lib/onboarding/actions";
import { SAVE_PROBLEMS, type Answers, type SaveProblem } from "@/lib/onboarding/questions";
import { useDraft } from "./drafts";
import { FoodQuestion } from "./food";
import { IntentQuestion } from "./intent";
import css from "./onboarding.module.css";
import { useSave } from "./use-save";

// Joins each question to its saved answer, the save on our server, and the questions before and after it.

const PATHS = { intent: "/onboarding", food: "/onboarding/food", after: "/onboarding/next", home: "/homies" };
type Props = { owner: string; saved: Answers };

const explain = (problem?: SaveProblem) => problem && { message: SAVE_PROBLEMS[problem], action: problem === "signed_out" ? { href: "/log-in", label: "Log in" } : undefined };

export function IntentStep({ owner, saved }: Props) {
  const router = useRouter();
  const intent = useDraft(owner, "intent", saved.intent);
  const save = useSave(PATHS.food);
  const [early, setEarly] = useState(false);
  return (
    <IntentQuestion
      value={intent.value} onChange={(value) => { intent.set(value); save.clear(); }} early={early} saving={save.saving} problem={explain(save.problem)}
      onBack={() => router.push(PATHS.home)}
      onContinue={() => (intent.value ? save.run(() => saveIntent(intent.value)) : setEarly(true))}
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
      onBack={() => router.push(PATHS.intent)}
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
export function StepSkeleton({ rows }: { rows: 1 | 2 }) {
  return (
    <div role="status" aria-label="Loading" className={`mx-auto flex w-full max-w-[30rem] flex-col px-(--gutter) ${css.step}`}>
      <div className="flex h-11 items-center"><Skeleton className="h-2 w-full rounded-full" /></div>
      <div className={css.question}><Skeleton className="h-10 w-4/5" /><Skeleton className="mt-3 h-6 w-1/2" /></div>
      <div className={rows === 2 ? css.tiles : "grid gap-4"}>{Array.from({ length: rows === 2 ? 6 : 3 }, (_, i) => <Skeleton key={i} className={`rounded-panel ${rows === 2 ? css.tile : "h-24"}`} />)}</div>
      <Skeleton className="mt-auto h-14 rounded-full" />
    </div>
  );
}
