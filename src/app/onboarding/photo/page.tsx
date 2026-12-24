import type { Metadata } from "next";
import { Suspense } from "react";
import { PhotosStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Add your photos", robots: { index: false } };

export default function PhotosPage() {
  return <Suspense fallback={<StepSkeleton kind="photo" />}><Question step={PhotosStep} /></Suspense>;
}
