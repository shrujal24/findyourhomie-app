import type { Metadata } from "next";
import { Suspense } from "react";
import { BedtimeStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "When do you go to bed?", robots: { index: false } };

export default function BedtimePage() {
  return <Suspense fallback={<StepSkeleton kind="bedtime" />}><Question step={BedtimeStep} /></Suspense>;
}
