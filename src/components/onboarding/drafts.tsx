"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Answers } from "@/lib/onboarding/questions";

type Drafts = Record<string, Partial<Answers>>;
const Store = createContext<[Drafts, (change: (drafts: Drafts) => Drafts) => void] | null>(null);

/** Lives in the onboarding layout, which Next keeps while the questions change, so going back finds every pick. */
export function DraftProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Drafts>({});
  return <Store value={[drafts, setDrafts]}>{children}</Store>;
}

/**
 * One answer as the person sees it: what they picked just now, or else what is saved. Kept apart by owner, so
 * someone else signing in on the same phone never sees it.
 */
export function useDraft<K extends keyof Answers>(owner: string, key: K, saved: Answers[K]) {
  const [drafts, change] = useContext(Store)!;
  const put = (value: Answers[K] | undefined) => change((all) => ({ ...all, [owner]: { ...all[owner], [key]: value } }));
  return { value: (drafts[owner]?.[key] as Answers[K] | undefined) ?? saved, set: put, drop: () => put(undefined) };
}
