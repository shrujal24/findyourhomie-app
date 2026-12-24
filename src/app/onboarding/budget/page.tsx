import type { Metadata } from "next";
import { Suspense } from "react";
import { BudgetStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "What's your monthly budget?", robots: { index: false } };

export default function BudgetPage() {
  return <Suspense fallback={<StepSkeleton kind="budget" />}><Question step={BudgetStep} /></Suspense>;
}
