import type { Metadata } from "next";
import { Suspense } from "react";
import { RoomWhenStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "When is it available?", robots: { index: false } };

export default function RoomWhenPage() {
  return <Suspense fallback={<StepSkeleton kind="room-when" />}><Question step={RoomWhenStep} /></Suspense>;
}
