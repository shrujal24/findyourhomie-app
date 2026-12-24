import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkFromStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Where do you work or study?", robots: { index: false } };

export default function WorkFromPage() {
  return <Suspense fallback={<StepSkeleton kind="work-from" />}><Question step={WorkFromStep} /></Suspense>;
}
