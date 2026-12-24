import type { Metadata } from "next";
import { Suspense } from "react";
import { DealBreakersStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Any deal-breakers?", robots: { index: false } };

export default function DealBreakersPage() {
  return <Suspense fallback={<StepSkeleton kind="deal-breakers" />}><Question step={DealBreakersStep} /></Suspense>;
}
