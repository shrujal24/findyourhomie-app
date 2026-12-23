import type { Metadata } from "next";
import { Suspense } from "react";
import { FoodStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "What do you eat?", robots: { index: false } };

export default function FoodPage() {
  return <Suspense fallback={<StepSkeleton rows={2} />}><Question step={FoodStep} /></Suspense>;
}
