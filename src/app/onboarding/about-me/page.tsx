import type { Metadata } from "next";
import { Suspense } from "react";
import { AboutMeStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "A little about you", robots: { index: false } };

export default function AboutMePage() {
  return <Suspense fallback={<StepSkeleton kind="about-me" />}><Question step={AboutMeStep} /></Suspense>;
}
