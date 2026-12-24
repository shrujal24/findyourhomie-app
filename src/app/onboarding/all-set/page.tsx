import type { Metadata } from "next";
import { Suspense } from "react";
import { AllSetStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "You're all set", robots: { index: false } };

export default function AllSetPage() {
  return <Suspense fallback={<StepSkeleton kind="all-set" />}><Question step={AllSetStep} /></Suspense>;
}
