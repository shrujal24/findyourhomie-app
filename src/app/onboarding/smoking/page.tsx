import type { Metadata } from "next";
import { Suspense } from "react";
import { SmokingStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Do you smoke or drink?", robots: { index: false } };

export default function SmokingPage() {
  return <Suspense fallback={<StepSkeleton kind="smoking" />}><Question step={SmokingStep} /></Suspense>;
}
