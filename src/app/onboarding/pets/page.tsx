import type { Metadata } from "next";
import { Suspense } from "react";
import { PetsStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "How about pets?", robots: { index: false } };

export default function PetsPage() {
  return <Suspense fallback={<StepSkeleton kind="pets" />}><Question step={PetsStep} /></Suspense>;
}
