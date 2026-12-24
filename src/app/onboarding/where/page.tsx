import type { Metadata } from "next";
import { Suspense } from "react";
import { WhereStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Where do you want to live?", robots: { index: false } };

export default function WherePage() {
  return <Suspense fallback={<StepSkeleton kind="where" />}><Question step={WhereStep} /></Suspense>;
}
