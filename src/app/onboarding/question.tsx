import { redirect } from "next/navigation";
import type { ComponentType } from "react";
import { LoadFailed } from "@/components/onboarding/flow";
import { loadAnswers } from "@/lib/onboarding/answers";
import type { Answers } from "@/lib/onboarding/questions";
import { ProfileNext } from "./profile-next";

/** Loads what this person has answered, then shows the question. Onboarding needs an account. */
export async function Question({ step: Step }: { step: ComponentType<{ owner: string; saved: Answers }> }) {
  const loaded = await loadAnswers();
  if (!("problem" in loaded)) return <Step owner={loaded.userId} saved={loaded.answers} />;
  if (loaded.problem === "signed_out") redirect("/log-in");
  // Accounts aren't connected on this address yet, as on the live site.
  if (loaded.problem === "not_ready") return <ProfileNext />;
  return <LoadFailed />;
}
