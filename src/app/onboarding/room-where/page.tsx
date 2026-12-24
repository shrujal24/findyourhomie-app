import type { Metadata } from "next";
import { Suspense } from "react";
import { RoomWhereStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Where is your room?", robots: { index: false } };

export default function RoomWherePage() {
  return <Suspense fallback={<StepSkeleton kind="room-where" />}><Question step={RoomWhereStep} /></Suspense>;
}
