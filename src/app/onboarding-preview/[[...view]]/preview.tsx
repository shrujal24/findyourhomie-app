"use client";

import { AllSet } from "@/components/onboarding/all-set";
import { AnswerTiles } from "@/components/onboarding/answer-tiles";
import { IntentCards } from "@/components/onboarding/intent";
import { Step } from "@/components/onboarding/step";
import { FOOD } from "@/lib/lifestyle";
import { useAnswers } from "../answers";

const BASE = "/onboarding-preview";

export function Preview({ view }: { view: string }) {
  const { intent, setIntent, food, setFood } = useAnswers();
  if (view === "intent") {
    return (
      <Step title="What brings you here?" hint="You can change this later." progress={{ from: 0, to: 0.2 }} back={BASE} next={`${BASE}/food`} ready={intent !== null} nudge="Pick one to continue." skyline>
        <IntentCards value={intent} onChange={setIntent} />
      </Step>
    );
  }
  if (view === "food") {
    return (
      <Step title="What do you eat?" hint="Pick all that fit." progress={{ from: 0.2, to: 0.5 }} back={`${BASE}/intent`} next={`${BASE}/all-set`} skip ready={food.length > 0} nudge="Pick at least one, or skip.">
        <AnswerTiles legend="What do you eat?" options={FOOD} value={food} onChange={setFood} />
      </Step>
    );
  }
  const eats = food.length ? food.slice(0, 2) : (["veg"] as const);
  return <AllSet profile={{ name: "Your name", age: 24, area: "Brampton", budget: "$800 to $1,000", lifestyle: [...eats, ...(["chai", "early", "tidy"] as const)].slice(0, 4) }} home="/homies" edit={BASE} />;
}
