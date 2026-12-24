import type { Metadata } from "next";
import { Suspense } from "react";
import { LanguagesStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Which languages do you speak?", robots: { index: false } };

export default function LanguagesPage() {
  return <Suspense fallback={<StepSkeleton kind="languages" />}><Question step={LanguagesStep} /></Suspense>;
}
