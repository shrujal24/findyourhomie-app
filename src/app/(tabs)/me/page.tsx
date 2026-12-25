import type { Metadata } from "next";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { LogOutButton } from "@/components/account/log-out-button";
import { getAuth } from "@/lib/auth/client";
import { loadAnswers } from "@/lib/onboarding/answers";
import { hiddenBecause } from "@/lib/onboarding/visible";
import { LookingStatusRow } from "./looking-status";
import { MeScreen } from "./me-screen";
import { ProfileCard, ProfileSkeleton, ProfileTrouble, SampleCard } from "./profile-card";
import { TryAgain } from "@/components/shell/try-again";

export const metadata: Metadata = { title: "Me" };

export default function MePage() {
  return <MeScreen profile={<Suspense fallback={<ProfileSkeleton />}><Profile /></Suspense>} status={<Suspense fallback={<div className="h-16" />}><Status /></Suspense>} logOut={<Suspense><LogOut /></Suspense>} />;
}

/** Read once per visit, for the card and the status. */
const answersOnce = cache(() => loadAnswers());

async function Status() {
  await connection();
  const loaded = await answersOnce();
  if ("problem" in loaded) return loaded.problem === "unavailable" ? null : <LookingStatusRow />;
  const { status } = loaded.answers;
  return <LookingStatusRow saved={status} missing={hiddenBecause({ ...loaded.answers, status: "looking" })} />;
}

async function Profile() {
  await connection();
  const loaded = await answersOnce();
  if (!("problem" in loaded)) return <ProfileCard answers={loaded.answers} />;
  return loaded.problem === "unavailable" ? <ProfileTrouble retry={<TryAgain />} /> : <SampleCard />;
}

async function LogOut() {
  // Supabase checks the time to see if a session has run out, which Next only allows once a real visit begins.
  await connection();
  const claims = await (await getAuth())?.getClaims().catch(() => null);
  return claims?.data ? <LogOutButton /> : null;
}
