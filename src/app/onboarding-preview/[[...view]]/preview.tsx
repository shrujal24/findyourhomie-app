"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AllSet } from "@/components/onboarding/all-set";
import { useDraft } from "@/components/onboarding/drafts";
import { FoodQuestion } from "@/components/onboarding/food";
import { IntentQuestion } from "@/components/onboarding/intent";
import { useSave } from "@/components/onboarding/use-save";
import { SAVE_PROBLEMS, type SaveResult } from "@/lib/onboarding/questions";

const BASE = "/onboarding-preview";
// Pretends to save, so the waiting state can be seen. "food-error" fails the first time, then works.
const pretend = (ok: boolean) => new Promise<SaveResult>((done) => setTimeout(() => done(ok ? { ok } : { ok, problem: "unavailable" }), 500));

export function Preview({ view }: { view: string }) {
  const router = useRouter();
  const intent = useDraft("sample", "intent", null);
  const food = useDraft("sample", "food", view === "food-picked" ? ["veg", "nonveg"] : null);
  const save = useSave(view === "intent" ? `${BASE}/food` : `${BASE}/all-set`);
  const [early, setEarly] = useState(false);
  const [failed, setFailed] = useState(false);
  const shared = { saving: save.saving, problem: save.problem && { message: SAVE_PROBLEMS[save.problem] } };

  if (view === "intent") return <IntentQuestion {...shared} early={early} value={intent.value} onChange={intent.set} onBack={() => router.push(BASE)} onContinue={() => (intent.value ? save.run(() => pretend(true)) : setEarly(true))} />;
  if (view.startsWith("food")) {
    const fails = view === "food-error" && !failed;
    return (
      <FoodQuestion {...shared} value={food.value ?? []} onChange={(value) => { food.set(value); save.clear(); }}
        onBack={() => router.push(`${BASE}/intent`)} onSkip={() => { food.drop(); router.push(`${BASE}/all-set`); }}
        onContinue={() => save.run(async () => { const result = await pretend(!fails); setFailed(true); return result; })} />
    );
  }
  const eats = food.value?.length ? food.value.slice(0, 2) : (["veg"] as const);
  return <AllSet profile={{ name: "Your name", age: 24, area: "Brampton", budget: "$800 to $1,000", lifestyle: [...eats, ...(["chai", "early", "tidy"] as const)].slice(0, 4) }} home="/homies" edit={BASE} />;
}
