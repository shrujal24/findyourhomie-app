import type { Metadata } from "next";
import { Suspense } from "react";
import { AboutStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Tell us about you", robots: { index: false } };

export default function AboutPage() {
  return <Suspense fallback={<StepSkeleton kind="about" />}><Question step={AboutStep} /></Suspense>;
}
