import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/account/parts";
import { VerifyEmail } from "@/components/account/screens";
import { EMAIL_COOKIE } from "@/lib/auth/cookies";

export const metadata: Metadata = { title: "Check your email", robots: { index: false } };

export default function VerifyEmailPage() {
  return <Suspense fallback={<ScreenSkeleton title="Check your email" back className="min-h-132" />}><Screen /></Suspense>;
}

async function Screen() {
  const email = (await cookies()).get(EMAIL_COOKIE)?.value ?? null;
  return <VerifyEmail email={email} />;
}
