"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { removePhoto, saveAbout, saveBudget, saveFood, saveHabit, saveIntents, saveLanguages, savePhoto, saveRent, saveRoomWhere, saveWhen, saveWhere, saveWork } from "@/lib/onboarding/actions";
import type { HabitId } from "@/lib/habits";
import { BUDGET, tidyBudget } from "@/lib/onboarding/amounts";
import { SAVE_PROBLEMS, type Answers, type Moving, type SaveProblem } from "@/lib/onboarding/questions";
import { around, type StepId } from "@/lib/onboarding/steps";
import { AboutQuestion, WorkQuestion } from "./basics";
import { useDraft } from "./drafts";
import { FoodQuestion } from "./food";
import { IntentQuestion } from "./intent";
import css from "./onboarding.module.css";
import { PhotoQuestion } from "./photo";
import { ASK, HABIT_HINT, HabitQuestion, habitOptions, LANGUAGES_HINT, LANGUAGES_TITLE, LanguagesQuestion } from "./quiz";
import { Heading } from "./step";
import { usePhoto } from "./use-photo";
import { useSave } from "./use-save";
import { BudgetQuestion, PRIVATE_NOTE, RentQuestion, RoomWhereQuestion, TITLES, WhenQuestion, WhereQuestion } from "./where-when";

// Joins each question to its saved answer, the save on our server, and the questions before and after it.

type Props = { owner: string; saved: Answers };

const explain = (problem?: SaveProblem) => problem && { message: SAVE_PROBLEMS[problem], action: problem === "signed_out" ? { href: "/log-in", label: "Log in" } : undefined };

/** Where this question leads for this person, which depends on what brought them here. */
function useStep(id: StepId, { owner, saved }: Props) {
  const router = useRouter();
  const { value: intents } = useDraft(owner, "intents", saved.intents);
  const { back, next, progress } = around(id, intents);
  const save = useSave(next);
  return {
    save, progress,
    leave: () => router.push(next),
    frame: { saving: save.saving, problem: explain(save.problem), onBack: () => router.push(back) },
  };
}

export function IntentStep(props: Props) {
  const intents = useDraft(props.owner, "intents", props.saved.intents);
  const { save, frame } = useStep("intent", props);
  const [early, setEarly] = useState(false);
  const picked = intents.value ?? [];
  return (
    <IntentQuestion
      {...frame} value={picked} onChange={(value) => { intents.set(value); save.clear(); }} early={early}
      onContinue={() => (picked.length ? save.run(() => saveIntents(picked)) : setEarly(true))}
    />
  );
}

// Skip saves nothing, and forgets picks that were never saved. What was saved before stays.

export function AboutStep({ suggestedName, ...props }: Props & { suggestedName: string }) {
  const { owner, saved } = props;
  const name = useDraft(owner, "name", saved.name);
  const born = useDraft(owner, "born", saved.born);
  const gender = useDraft(owner, "gender", saved.gender);
  const { save, frame, leave } = useStep("about", props);
  const value = { name: name.value ?? suggestedName, born: born.value ?? "", gender: gender.value };
  return (
    <AboutQuestion
      {...frame} value={value} nameHint={!saved.name && suggestedName && value.name === suggestedName ? "From your Google account. Change it if you like." : undefined}
      onChange={(next) => { name.set(next.name); born.set(next.born); gender.set(next.gender); save.clear(); }}
      onSkip={() => { name.drop(); born.drop(); gender.drop(); leave(); }}
      onContinue={() => save.run(() => saveAbout(value.name, value.born, value.gender))}
    />
  );
}

export function WorkStep(props: Props) {
  const { owner, saved } = props;
  const occupation = useDraft(owner, "occupation", saved.occupation);
  const workplace = useDraft(owner, "workplace", saved.workplace);
  const { save, frame, leave } = useStep("work", props);
  const value = { occupation: occupation.value, workplace: workplace.value ?? "" };
  return (
    <WorkQuestion
      {...frame} value={value}
      onChange={(next) => { occupation.set(next.occupation); workplace.set(next.workplace); save.clear(); }}
      onSkip={() => { occupation.drop(); workplace.drop(); leave(); }}
      onContinue={() => save.run(() => saveWork(value.occupation, value.workplace))}
    />
  );
}

export function WhereStep(props: Props) {
  const areas = useDraft(props.owner, "areas", props.saved.areas);
  const commute = useDraft(props.owner, "commute", props.saved.commute);
  const { save, frame, leave, progress } = useStep("where", props);
  const value = { areas: areas.value ?? [], commute: commute.value ?? "" };
  return (
    <WhereQuestion
      {...frame} progress={progress} value={value}
      onChange={(next) => { areas.set(next.areas); commute.set(next.commute); save.clear(); }}
      onSkip={() => { areas.drop(); commute.drop(); leave(); }}
      onContinue={() => save.run(() => saveWhere(value.areas, value.commute))}
    />
  );
}

const NO_PLAN: Moving = { when: null, date: "", stay: null };

function MovingStep({ of, ...props }: Props & { of: "when" | "room-when" }) {
  const key = of === "when" ? "moving" : "roomMoving";
  const plan = useDraft(props.owner, key, props.saved[key]);
  const { save, frame, leave, progress } = useStep(of, props);
  const value = plan.value ?? NO_PLAN;
  return (
    <WhenQuestion
      {...frame} of={of} progress={progress} value={value}
      onChange={(next) => { plan.set(next); save.clear(); }}
      onSkip={() => { plan.drop(); leave(); }}
      onContinue={() => save.run(() => saveWhen(of, value.when, value.date, value.stay))}
    />
  );
}
export const WhenStep = (props: Props) => <MovingStep {...props} of="when" />;
export const RoomWhenStep = (props: Props) => <MovingStep {...props} of="room-when" />;

export function BudgetStep(props: Props) {
  const budget = useDraft(props.owner, "budget", props.saved.budget);
  const { save, frame, leave, progress } = useStep("budget", props);
  const value = budget.value ?? BUDGET.start;
  return (
    <BudgetQuestion
      {...frame} progress={progress} value={value}
      onChange={(next) => { budget.set(next); save.clear(); }}
      onSkip={() => { budget.drop(); leave(); }}
      // Someone may tap Continue while an amount is still half tidied.
      onContinue={() => { const tidied = tidyBudget(value); budget.set(tidied); void save.run(() => saveBudget(tidied)); }}
    />
  );
}

export function RoomWhereStep(props: Props) {
  const city = useDraft(props.owner, "roomCity", props.saved.roomCity);
  const area = useDraft(props.owner, "roomArea", props.saved.roomArea);
  const { save, frame, leave, progress } = useStep("room-where", props);
  const value = { city: city.value, area: area.value ?? "" };
  // A new key redraws the city's name after Skip puts the saved one back.
  const [round, setRound] = useState(0);
  return (
    <RoomWhereQuestion
      key={round} {...frame} progress={progress} value={value}
      onChange={(next) => { city.set(next.city); area.set(next.area); save.clear(); }}
      onSkip={() => { city.drop(); area.drop(); setRound(round + 1); leave(); }}
      onContinue={() => save.run(() => saveRoomWhere(value.city, value.area))}
    />
  );
}

export function RentStep(props: Props) {
  const rent = useDraft(props.owner, "rent", props.saved.rent);
  const { save, frame, leave, progress } = useStep("rent", props);
  return (
    <RentQuestion
      {...frame} progress={progress} value={rent.value}
      onChange={(next) => { rent.set(next); save.clear(); }}
      onSkip={() => { rent.drop(); leave(); }}
      onContinue={() => save.run(() => saveRent(rent.value))}
    />
  );
}

export function FoodStep(props: Props) {
  const food = useDraft(props.owner, "food", props.saved.food);
  const { save, frame, leave } = useStep("food", props);
  const picked = food.value ?? [];
  return (
    <FoodQuestion
      {...frame} value={picked} onChange={(value) => { food.set(value); save.clear(); }}
      onSkip={() => { food.drop(); leave(); }}
      onContinue={() => save.run(() => saveFood(picked))}
    />
  );
}

export function LanguagesStep(props: Props) {
  const languages = useDraft(props.owner, "languages", props.saved.languages);
  const { save, frame, leave, progress } = useStep("languages", props);
  const picked = languages.value ?? [];
  return (
    <LanguagesQuestion
      {...frame} progress={progress} value={picked} onChange={(value) => { languages.set(value); save.clear(); }}
      onSkip={() => { languages.drop(); leave(); }}
      onContinue={() => save.run(() => saveLanguages(picked))}
    />
  );
}

/** One habit from the quiz. They all work the same way. */
function HabitStep({ habit, ...props }: Props & { habit: HabitId }) {
  const answer = useDraft(props.owner, habit, props.saved[habit]);
  // "work" is already the question about what someone does.
  const { save, frame, leave, progress } = useStep(habit === "work" ? "work-from" : habit, props);
  return (
    <HabitQuestion
      {...frame} habit={habit} progress={progress} value={answer.value} onChange={(value) => { answer.set(value); save.clear(); }}
      onSkip={() => { answer.drop(); leave(); }}
      onContinue={() => save.run(() => saveHabit(habit, answer.value))}
    />
  );
}
export const BedtimeStep = (props: Props) => <HabitStep {...props} habit="bedtime" />;
export const TidinessStep = (props: Props) => <HabitStep {...props} habit="tidiness" />;
export const GuestsStep = (props: Props) => <HabitStep {...props} habit="guests" />;
export const SmokingStep = (props: Props) => <HabitStep {...props} habit="smoking" />;
export const PetsStep = (props: Props) => <HabitStep {...props} habit="pets" />;
export const WorkFromStep = (props: Props) => <HabitStep {...props} habit="work" />;

export function PhotoStep(props: Props) {
  const photo = usePhoto(props.saved.photo);
  const { save, frame, leave } = useStep("photo", props);
  const { change } = photo;
  const store = async () => {
    const form = new FormData();
    if (change?.kind === "new") { form.set("photo", change.file, "photo.jpg"); form.set("hue", String(change.hue ?? "")); }
    const result = await (change?.kind === "new" ? savePhoto(form) : removePhoto());
    if (result.ok) photo.settled();
    return result;
  };
  return (
    <PhotoQuestion
      {...frame} src={photo.shown} preparing={photo.preparing} trouble={photo.trouble}
      onPick={(file) => { save.clear(); void photo.pick(file); }} onRemove={() => { save.clear(); photo.remove(); }}
      onSkip={() => { photo.reset(); leave(); }}
      // Nothing changed means nothing to save. Waits while a chosen photo is still being made ready.
      onContinue={() => { if (!photo.preparing) { if (change) void save.run(store); else leave(); } }}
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

type Kind = "cards" | "tiles" | "about" | "work" | "photo" | "languages" | "work-from" | Exclude<HabitId, "work"> | keyof typeof TITLES;

/** Headings that are known before the answers are, so they show at once. */
function headingOf(kind: Kind) {
  if (kind in TITLES) return { title: TITLES[kind as keyof typeof TITLES], hint: kind === "room-where" ? PRIVATE_NOTE : undefined };
  if (kind === "languages") return { title: LANGUAGES_TITLE, hint: LANGUAGES_HINT, steady: true };
  const habit = habitOf(kind);
  return habit && { title: ASK[habit].title, hint: HABIT_HINT, steady: true };
}
const habitOf = (kind: Kind) => (kind === "work-from" ? "work" : kind !== "work" && kind in ASK ? (kind as HabitId) : undefined);

/** Same places and heights as a question, so nothing moves when it arrives. */
export function StepSkeleton({ kind }: { kind: Kind }) {
  const heading = headingOf(kind), habit = habitOf(kind);
  const tiles = habit ? habitOptions(habit).length : kind === "tiles" ? 6 : 0;
  const field = <div><Skeleton className="mb-2 h-6 w-28" /><Skeleton className="h-14 rounded-field" /></div>;
  const choices = <div className={css.choices}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className={`rounded-panel ${css.choice} ${kind === "work" ? css.tall : ""}`} />)}</div>;
  return (
    <div role="status" aria-label="Loading" className={`mx-auto flex w-full max-w-[30rem] flex-col px-(--gutter) ${css.step}`}>
      <div className="flex h-11 items-center"><Skeleton className="h-2 w-full rounded-full" /></div>
      {heading ? <div className={`${css.question} ${heading.steady ? css.steady : ""}`}><Heading title={heading.title} />{heading.hint && <p className="mt-3 text-lead">{heading.hint}</p>}</div> : <div className={css.question}><Skeleton className="h-10 w-4/5" />{(kind === "cards" || kind === "tiles" || kind === "photo") && <Skeleton className="mt-3 h-6 w-1/2" />}</div>}
      {kind === "cards" && <div className="grid gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-panel" />)}</div>}
      {kind === "languages" && <div className={css.pills}>{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-12 rounded-full" />)}</div>}
      {tiles > 0 && <div className={css.tiles}>{Array.from({ length: tiles }, (_, i) => <Skeleton key={i} className={`rounded-panel ${css.tile}`} />)}</div>}
      {kind === "about" && <div className="grid gap-6">{field}{field}{choices}</div>}
      {kind === "work" && <div className="grid gap-8">{choices}{field}</div>}
      {kind === "photo" && <div className="flex flex-col items-center pt-4"><Skeleton className="size-48 rounded-full" /><Skeleton className="mt-6 h-12 w-44 rounded-full" /></div>}
      {kind === "where" && <div className="grid gap-8"><div>{field}<div className="mt-4 flex flex-wrap gap-3">{["w-32", "w-36", "w-32"].map((w, i) => <Skeleton key={i} className={`h-12 rounded-full ${w}`} />)}</div></div>{field}</div>}
      {(kind === "when" || kind === "room-when") && <div className="grid gap-6"><div className="grid gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-15 rounded-panel" />)}</div><div><Skeleton className="mb-2 h-6 w-32" />{choices}</div></div>}
      {kind === "room-where" && <div className="grid gap-6">{field}{field}</div>}
      {(kind === "budget" || kind === "rent") && <div className="pt-6"><Skeleton className={`rounded-panel ${css.amount} ${kind === "rent" ? css.big : ""}`} /></div>}
      <Skeleton className="mt-auto h-14 rounded-full" />
    </div>
  );
}
