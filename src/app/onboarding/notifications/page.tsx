import type { Metadata } from "next";
import { Suspense } from "react";
import { NotificationsStep, StepSkeleton } from "@/components/onboarding/flow";
import { Question } from "../question";

export const metadata: Metadata = { title: "Don't miss a match", robots: { index: false } };

export default function NotificationsPage() {
  return <Suspense fallback={<StepSkeleton kind="notifications" />}><Question step={NotificationsStep} /></Suspense>;
}
