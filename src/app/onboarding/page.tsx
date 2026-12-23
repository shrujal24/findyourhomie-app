import type { Metadata } from "next";
import { Suspense } from "react";
import { IntentStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "./question";

export const metadata: Metadata = { title: "What brings you here?", robots: { index: false } };

export default function IntentPage() {
  return <Suspense fallback={<StepSkeleton kind="cards" />}><Question step={IntentStep} /></Suspense>;
}
