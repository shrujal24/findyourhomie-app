"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { askedPush, turnOnPush } from "@/components/pwa/push";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { addPhoto, removePhoto, saveAbout, saveAboutMe, saveBudget, saveDealBreakers, saveFood, saveHabit, saveIntents, saveLanguages, saveRent, saveRoomWhere, saveWhen, saveWhere, saveWork, setMainPhoto } from "@/lib/onboarding/actions";
import type { HabitId } from "@/lib/habits";
import { BUDGET, tidyBudget } from "@/lib/onboarding/amounts";
import { SAVE_PROBLEMS, type Answers, type Moving, type SaveProblem } from "@/lib/onboarding/questions";
import { previewOf } from "@/lib/onboarding/preview-of";
import { around, isLooking, type StepId } from "@/lib/onboarding/steps";
import { AboutQuestion, WorkQuestion } from "./basics";
import { AllSet } from "./all-set";
import { useDraft } from "./drafts";
import { AboutMeQuestion, DealBreakersQuestion, NotificationsQuestion } from "./finish";
import { FoodQuestion } from "./food";
import { IntentQuestion } from "./intent";
import css from "./onboarding.module.css";
import { PhotosQuestion } from "./photos";
import { ASK, HABIT_HINT, HabitQuestion, habitOptions, LANGUAGES_HINT, LANGUAGES_TITLE, LanguagesQuestion } from "./quiz";
import { Heading } from "./step";
import { usePhotos } from "./use-photos";
import { useSave } from "./use-save";
import { BudgetQuestion, PRIVATE_NOTE, RentQuestion, RoomWhereQuestion, TITLES, WhenQuestion, WhereQuestion } from "./where-when";

// Joins each question to its saved answer, the save on our server, and the questions before and after it.

type Props = { owner: string; saved: Answers };

const explain = (problem?: SaveProblem) => problem && { message: SAVE_PROBLEMS[problem], action: problem === "signed_out" ? { href: "/log-in", label: "Log in" } : undefined };

const ALL_SET = "/onboarding/all-set";

/** Where this question leads for this person, which depends on what brought them here, or on the page they opened it from. */
function useStep(id: StepId, { owner, saved }: Props, instead?: string) {
  const router = useRouter();
  const { value: intents } = useDraft(owner, "intents", saved.intents);
  const { back, next: usual, progress } = around(id, intents, useSearchParams().get("from"));
  const next = instead ?? usual;
  const save = useSave(next);
  return {
    save, progress,
    leave: () => router.push(next),
    frame: { saving: save.saving, problem: explain(save.problem), onBack: () => router.push(back), progress, label: progress === undefined ? "Save" : undefined },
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
// The basics and the area have no Skip: nobody can be matched without them.

export function AboutStep({ suggestedName, ...props }: Props & { suggestedName: string }) {
  const { owner, saved } = props;
  const name = useDraft(owner, "name", saved.name);
  const born = useDraft(owner, "born", saved.born);
  const gender = useDraft(owner, "gender", saved.gender);
  const { save, frame } = useStep("about", props);
  const value = { name: name.value ?? suggestedName, born: born.value ?? "", gender: gender.value };
  return (
    <AboutQuestion
      {...frame} value={value} nameHint={!saved.name && suggestedName && value.name === suggestedName ? "From your Google account. Change it if you like." : undefined}
      onChange={(next) => { name.set(next.name); born.set(next.born); gender.set(next.gender); save.clear(); }}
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
  const { save, frame, progress } = useStep("where", props);
  const value = { areas: areas.value ?? [], commute: commute.value ?? "" };
  return (
    <WhereQuestion
      {...frame} progress={progress} value={value}
      onChange={(next) => { areas.set(next.areas); commute.set(next.commute); save.clear(); }}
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

export function DealBreakersStep(props: Props) {
  const picks = useDraft(props.owner, "dealBreakers", props.saved.dealBreakers);
  const { save, frame, leave, progress } = useStep("deal-breakers", props);
  const value = picks.value ?? [];
  return (
    <DealBreakersQuestion
      {...frame} progress={progress} value={value} onChange={(next) => { picks.set(next); save.clear(); }}
      onSkip={() => { picks.drop(); leave(); }}
      onContinue={() => save.run(() => saveDealBreakers(value))}
    />
  );
}

const PHOTO_STORE = { add: addPhoto, remove: removePhoto, main: setMainPhoto };

/** Photos save themselves as they are chosen, so Continue only waits for the last one. */
export function PhotosStep(props: Props) {
  const photos = usePhotos(props.saved.photos, PHOTO_STORE);
  const { save, frame, leave, progress } = useStep("photo", props);
  // Setting up asks for one before moving on. Skip is there for anyone who would rather not yet. Later, in Me, it is just a list to change.
  const missing = progress !== undefined && photos.items.length === 0;
  const [early, setEarly] = useState(false);
  const then = <T extends unknown[]>(change: (...args: T) => void) => (...args: T) => { save.clear(); change(...args); };
  return (
    <PhotosQuestion
      {...frame} progress={progress} ready={!missing} nudge={early && missing ? "Add a photo, or skip for now." : undefined} items={photos.items} trouble={photos.trouble}
      onPick={then(photos.pick)} onRetry={then(photos.retry)} onRemove={then(photos.remove)} onMain={then(photos.main)}
      onSkip={leave}
      onContinue={() => missing ? setEarly(true) : save.run(async () => ((await photos.finish()) ? { ok: true } : { ok: false, problem: "photos" }))}
    />
  );
}

const never = () => () => {};
/** Whether this browser can ask about notifications and hasn't yet. iPhones only can once the app is on the home screen. */
const useCanAsk = () => useSyncExternalStore(never, () => "Notification" in window && Notification.permission === "default", () => null);

export function AboutMeStep(props: Props) {
  const prompts = useDraft(props.owner, "prompts", props.saved.prompts);
  const { save, frame, leave, progress } = useStep("about-me", props);
  return (
    <AboutMeQuestion
      {...frame} progress={progress} value={prompts.value} onChange={(next) => { prompts.set(next); save.clear(); }}
      onSkip={() => { prompts.drop(); leave(); }}
      onContinue={() => save.run(() => saveAboutMe(prompts.value))}
    />
  );
}

/** Not part of the start: we'll ask once there are alerts to send, such as after a first match. */
export function NotificationsStep(props: Props) {
  const router = useRouter();
  const canAsk = useCanAsk();
  const { frame: { onBack }, progress } = useStep("notifications", props, ALL_SET);
  const [asking, setAsking] = useState(false);
  // Replaces this page, so Back from the end never lands on a question that is already settled.
  const leave = () => { askedPush(); router.replace(ALL_SET); };
  const settled = canAsk === false && !asking;
  useEffect(() => { if (settled) router.replace(ALL_SET); }, [settled, router]);
  if (canAsk === null || settled) return <StepSkeleton kind="notifications" />;
  const allow = async () => {
    setAsking(true);
    // Yes or no, it is their choice and the phone remembers it. We only move on.
    // The last part talks to our server. It can finish while they move on.
    await Promise.race([turnOnPush(), new Promise((done) => setTimeout(done, 1500))]);
    leave();
  };
  return <NotificationsQuestion onBack={onBack} progress={progress} saving={asking} onAllow={allow} onLater={leave} />;
}

/** The finished profile, from what is saved. What opens first is the shared `link` they came for, or else the tab that fits why they came. */
export function AllSetStep({ saved, link }: Props & { link: string | null }) {
  const { intents } = saved;
  if (!link && !isLooking(intents)) return <AllSet profile={previewOf(saved)} home="/post-room" label="Post my room" edit={{ href: "/homies", label: "Look around first" }} />;
  return <AllSet profile={previewOf(saved)} home={link ?? (intents?.includes("need") ? "/rooms" : "/homies")} edit={{ href: "/me/profile", label: "Edit my profile" }} />;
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

type Kind = "cards" | "tiles" | "about" | "work" | "photo" | "deal-breakers" | "about-me" | "notifications" | "all-set" | "languages" | "work-from" | Exclude<HabitId, "work"> | keyof typeof TITLES;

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
      {heading ? <div className={`${css.question} ${heading.steady ? css.steady : ""}`}><Heading title={heading.title} />{heading.hint && <p className="mt-3 text-lead">{heading.hint}</p>}</div> : <div className={css.question}><Skeleton className="h-10 w-4/5" />{(kind === "cards" || kind === "tiles" || kind === "deal-breakers" || kind === "about-me" || kind === "notifications" || kind === "all-set") && <Skeleton className="mt-3 h-6 w-1/2" />}</div>}
      {kind === "cards" && <div className="grid gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-panel" />)}</div>}
      {kind === "languages" && <div className={css.pills}>{Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-12 rounded-full" />)}</div>}
      {tiles > 0 && <div className={css.tiles}>{Array.from({ length: tiles }, (_, i) => <Skeleton key={i} className={`rounded-panel ${css.tile}`} />)}</div>}
      {kind === "about" && <div className="grid gap-6">{field}{field}{choices}</div>}
      {kind === "work" && <div className="grid gap-8">{choices}{field}</div>}
      {kind === "photo" && <div className="grid grid-cols-2 gap-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className={`rounded-panel ${css.photo}`} />)}</div>}
      {kind === "deal-breakers" && <><Skeleton className="mb-3 h-6 w-28" /><div className={css.choices}>{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className={`rounded-panel ${css.choice}`} />)}</div></>}
      {kind === "about-me" && <div className="grid gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 rounded-panel" />)}</div>}
      {kind === "all-set" && <div className="flex flex-col items-center"><Skeleton className="my-6 size-38 rounded-full" /><Skeleton className="h-7 w-32" /><Skeleton className="mt-2 h-6 w-28" /></div>}
      {kind === "where" && <div className="grid gap-8"><div>{field}<div className="mt-4 flex flex-wrap gap-3">{["w-32", "w-36", "w-32"].map((w, i) => <Skeleton key={i} className={`h-12 rounded-full ${w}`} />)}</div></div>{field}</div>}
      {(kind === "when" || kind === "room-when") && <div className="grid gap-6"><div className="grid gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-15 rounded-panel" />)}</div><div><Skeleton className="mb-2 h-6 w-32" />{choices}</div></div>}
      {kind === "room-where" && <div className="grid gap-6">{field}{field}</div>}
      {(kind === "budget" || kind === "rent") && <div className="pt-6"><Skeleton className={`rounded-panel ${css.amount} ${kind === "rent" ? css.big : ""}`} /></div>}
      <Skeleton className="mt-auto h-14 rounded-full" />
    </div>
  );
}
