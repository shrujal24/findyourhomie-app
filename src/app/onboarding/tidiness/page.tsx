import type { Metadata } from "next";
import { Suspense } from "react";
import { TidinessStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "How tidy are you?", robots: { index: false } };

export default function TidinessPage() {
  return <Suspense fallback={<StepSkeleton kind="tidiness" />}><Question step={TidinessStep} /></Suspense>;
}
