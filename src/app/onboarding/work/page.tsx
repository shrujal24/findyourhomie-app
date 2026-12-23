import type { Metadata } from "next";
import { Suspense } from "react";
import { StepSkeleton, WorkStep } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "What do you do?", robots: { index: false } };

export default function WorkPage() {
  return <Suspense fallback={<StepSkeleton kind="work" />}><Question step={WorkStep} /></Suspense>;
}
