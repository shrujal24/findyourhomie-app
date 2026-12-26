import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ComponentType } from "react";
import { LoadFailed } from "@/components/onboarding/flow";
import { LINK_COOKIE, sharedLink } from "@/lib/auth/cookies";
import { loadAnswers } from "@/lib/onboarding/answers";
import type { Answers } from "@/lib/onboarding/questions";
import { ProfileNext } from "./profile-next";

/** Loads what this person has answered, then shows the question. Onboarding needs an account. */
export async function Question({ step: Step }: { step: ComponentType<{ owner: string; saved: Answers; suggestedName: string; link: string | null }> }) {
  // The session check and the 18+ rule both ask for today's date, which Next only allows once a real visit begins.
  await connection();
  const loaded = await loadAnswers();
  if (!("problem" in loaded)) return <Step key={loaded.userId} owner={loaded.userId} saved={loaded.answers} suggestedName={loaded.suggestedName} link={sharedLink((await cookies()).get(LINK_COOKIE)?.value)} />;
  if (loaded.problem === "signed_out") redirect("/log-in");
  // Accounts aren't connected on this address yet, as on the live site.
  if (loaded.problem === "not_ready") return <ProfileNext />;
  return <LoadFailed />;
}
