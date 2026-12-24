import type { Metadata } from "next";
import { Suspense } from "react";
import { WhenStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "When do you want to move?", robots: { index: false } };

export default function WhenPage() {
  return <Suspense fallback={<StepSkeleton kind="when" />}><Question step={WhenStep} /></Suspense>;
}
