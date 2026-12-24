import type { Metadata } from "next";
import { Suspense } from "react";
import { PhotoStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Add a photo", robots: { index: false } };

export default function PhotoPage() {
  return <Suspense fallback={<StepSkeleton kind="photo" />}><Question step={PhotoStep} /></Suspense>;
}
