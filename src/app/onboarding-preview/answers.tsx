"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Intent } from "@/components/onboarding/intent";
import type { LifestyleId } from "@/lib/lifestyle";

function useSample() {
  const [intent, setIntent] = useState<Intent | null>(null);
  const [food, setFood] = useState<LifestyleId[]>([]);
  return { intent, setIntent, food, setFood };
}
const Answers = createContext<ReturnType<typeof useSample> | null>(null);

/** Keeps sample answers while moving between the preview screens. Nothing is saved. */
export function SampleAnswers({ children }: { children: ReactNode }) {
  return <Answers value={useSample()}>{children}</Answers>;
}
export const useAnswers = () => useContext(Answers)!;
