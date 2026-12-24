import type { Metadata } from "next";
import { Suspense } from "react";
import { RentStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "What's the monthly rent?", robots: { index: false } };

export default function RentPage() {
  return <Suspense fallback={<StepSkeleton kind="rent" />}><Question step={RentStep} /></Suspense>;
}
