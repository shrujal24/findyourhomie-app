import type { Metadata } from "next";
import { Suspense } from "react";
import { GuestsStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Guests and parties at home?", robots: { index: false } };

export default function GuestsPage() {
  return <Suspense fallback={<StepSkeleton kind="guests" />}><Question step={GuestsStep} /></Suspense>;
}
