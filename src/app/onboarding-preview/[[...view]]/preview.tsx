"use client";

import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";
import { AllSet } from "@/components/onboarding/all-set";
import { AboutQuestion, WorkQuestion } from "@/components/onboarding/basics";
import { useDraft } from "@/components/onboarding/drafts";
import { FoodQuestion } from "@/components/onboarding/food";
import { IntentQuestion } from "@/components/onboarding/intent";
import { AboutMeQuestion, DealBreakersQuestion, NotificationsQuestion } from "@/components/onboarding/finish";
import { PhotosQuestion } from "@/components/onboarding/photos";
import { HabitQuestion, LanguagesQuestion } from "@/components/onboarding/quiz";
import { usePhotos, type PhotoStore } from "@/components/onboarding/use-photos";
import { useSave } from "@/components/onboarding/use-save";
import { BudgetQuestion, RentQuestion, RoomWhereQuestion, WhenQuestion, WhereQuestion } from "@/components/onboarding/where-when";
import type { HabitId } from "@/lib/habits";
import type { LanguageId } from "@/lib/languages";
import { BUDGET } from "@/lib/onboarding/amounts";
import { SAVE_PROBLEMS, type DealBreaker, type Prompts, type SaveResult } from "@/lib/onboarding/questions";

const BASE = "/onboarding-preview";
// Pretends to save, so the waiting state can be seen. "food-error" fails the first time, then works.
const pretend = (ok: boolean) => new Promise<SaveResult>((done) => setTimeout(() => done(ok ? { ok } : { ok, problem: "unavailable" }), 500));

const EXTRA = ["where", "when", "budget", "room-where", "room-when", "rent", "food"];

const QUIZ = ["languages", "bedtime", "tidiness", "guests", "smoking", "pets", "work-from", "deal-breakers"];
const FINISH = ["deal-breakers", "photo", "about-me", "notifications", "all-set"];

/** Photos that go nowhere. The second one fails the first time. */
function pretendStore(): PhotoStore {
  let ids: string[] = [], tries = 0;
  const wait = () => new Promise((done) => setTimeout(done, 900));
  const list = () => ({ ok: true as const, photos: ids.map((id) => `?v=${id}`) });
  return {
    add: async () => { await wait(); if (++tries === 2) return { ok: false, problem: "unavailable" }; ids = [...ids, `p${tries}`]; return list(); },
    remove: async (id) => { ids = ids.filter((i) => i !== id); return list(); },
    main: async (id) => { ids = [id, ...ids.filter((i) => i !== id)]; return list(); },
  };
}

export function Preview({ view }: { view: string }) {
  const router = useRouter();
  const intents = useDraft("sample", "intents", null);
  const food = useDraft("sample", "food", view === "food-picked" ? ["veg", "nonveg"] : null);
  const [about, setAbout] = useState<ComponentProps<typeof AboutQuestion>["value"]>(view === "about-filled" ? { name: "Sample", born: "2002-05-14", gender: "woman" } : { name: "", born: "", gender: null });
  const [work, setWork] = useState<ComponentProps<typeof WorkQuestion>["value"]>(view === "work-filled" ? { occupation: "student", workplace: "Humber Polytechnic" } : { occupation: null, workplace: "" });
  const [where, setWhere] = useState<ComponentProps<typeof WhereQuestion>["value"]>({ areas: [], commute: "" });
  const [plan, setPlan] = useState<ComponentProps<typeof WhenQuestion>["value"]>({ when: null, date: "", stay: null });
  const [budget, setBudget] = useState(BUDGET.start);
  const [room, setRoom] = useState<ComponentProps<typeof RoomWhereQuestion>["value"]>({ city: null, area: "" });
  const [rent, setRent] = useState<number | null>(null);
  const [spoken, setSpoken] = useState<LanguageId[]>([]);
  const [habit, setHabit] = useState<string | null>(null);
  const quiz = QUIZ.indexOf(view);
  const extra = EXTRA.indexOf(view);
  const finish = FINISH.indexOf(view);
  const next = finish >= 0 ? (FINISH[finish + 1] ?? "") : quiz >= 0 ? QUIZ[quiz + 1] : extra >= 0 && view !== "food" ? EXTRA[extra + 1] : view === "intent" ? "about" : view === "about" || view === "about-filled" ? "work" : view.startsWith("work") ? "where" : view.startsWith("food") ? "languages" : "all-set";
  const save = useSave(`${BASE}/${next}`);
  const [store] = useState(pretendStore);
  const photos = usePhotos([], store);
  const [picks, setPicks] = useState<DealBreaker[]>([]);
  const [prompts, setPrompts] = useState<Prompts | null>(null);
  const [early, setEarly] = useState(false);
  const [failed, setFailed] = useState(false);
  const shared = { saving: save.saving, problem: save.problem && { message: SAVE_PROBLEMS[save.problem] } };

  if (view === "intent") return <IntentQuestion {...shared} early={early} value={intents.value ?? []} onChange={intents.set} onBack={() => router.push(BASE)} onContinue={() => (intents.value?.length ? save.run(() => pretend(true)) : setEarly(true))} />;
  const go = (to: string) => () => router.push(`${BASE}/${to}`);
  if (view === "about" || view === "about-filled") return <AboutQuestion {...shared} value={about} onChange={setAbout} onBack={go("intent")} onSkip={go("work")} onContinue={() => save.run(() => pretend(true))} />;
  if (view === "work" || view === "work-filled") return <WorkQuestion {...shared} value={work} onChange={setWork} onBack={go("about")} onSkip={go("where")} onContinue={() => save.run(() => pretend(true))} />;
  if (extra >= 0 && view !== "food") {
    const frame = { ...shared, progress: 32 + extra * 3, onBack: go(EXTRA[extra - 1] ?? "work"), onSkip: go(next), onContinue: () => void save.run(() => pretend(true)) };
    if (view === "where") return <WhereQuestion {...frame} value={where} onChange={setWhere} />;
    if (view === "budget") return <BudgetQuestion {...frame} value={budget} onChange={setBudget} />;
    if (view === "room-where") return <RoomWhereQuestion {...frame} value={room} onChange={setRoom} />;
    if (view === "rent") return <RentQuestion {...frame} value={rent} onChange={setRent} />;
    return <WhenQuestion {...frame} of={view === "when" ? "when" : "room-when"} value={plan} onChange={setPlan} />;
  }
  if (view.startsWith("food")) {
    const fails = view === "food-error" && !failed;
    return (
      <FoodQuestion {...shared} value={food.value ?? []} onChange={(value) => { food.set(value); save.clear(); }}
        onBack={go("work")} onSkip={() => { food.drop(); router.push(`${BASE}/languages`); }}
        onContinue={() => save.run(async () => { const result = await pretend(!fails); setFailed(true); return result; })} />
    );
  }
  if (quiz >= 0 && finish < 0) {
    const frame = { ...shared, progress: 54 + quiz * 4, onBack: go(QUIZ[quiz - 1] ?? "food"), onSkip: go(next), onContinue: () => void save.run(() => pretend(true)) };
    if (view === "languages") return <LanguagesQuestion {...frame} value={spoken} onChange={setSpoken} />;
    return <HabitQuestion {...frame} habit={view === "work-from" ? "work" : (view as HabitId)} value={habit} onChange={setHabit} />;
  }
  if (view === "all-set") return <AllSet profile={{ title: "Sample, 24", place: "Brampton", money: "$800 to $1,000", traits: ["Tidy enough", "Happy with pets", "Hindi", "Gujarati"] }} home="/homies" edit={{ href: BASE, label: "Edit my profile" }} />;
  const frame = { ...shared, progress: [82, 87, 92, 96][finish], onBack: go(FINISH[finish - 1] ?? "work-from"), onSkip: go(next), onContinue: () => void save.run(() => pretend(true)) };
  if (view === "deal-breakers") return <DealBreakersQuestion {...frame} value={picks} onChange={setPicks} />;
  if (view === "about-me") return <AboutMeQuestion {...frame} value={prompts} onChange={setPrompts} />;
  if (view === "notifications") return <NotificationsQuestion progress={96} onBack={frame.onBack} onAllow={go(next)} onLater={go(next)} />;
  return <PhotosQuestion {...frame} items={photos.items} trouble={photos.trouble} onPick={photos.pick} onRetry={photos.retry} onRemove={photos.remove} onMain={photos.main} onContinue={() => void save.run(async () => ((await photos.finish()) ? { ok: true } : { ok: false, problem: "photos" }))} />;
}
