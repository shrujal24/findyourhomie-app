import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/account/parts";
import { ResetPassword } from "@/components/account/screens";
import { hasPending } from "@/lib/auth/client";
import { EMAIL_COOKIE } from "@/lib/auth/cookies";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ResetPasswordPage() {
  return <Suspense fallback={<ScreenSkeleton title="Check your email" back className="min-h-118" />}><Screen /></Suspense>;
}

async function Screen() {
  const email = (await cookies()).get(EMAIL_COOKIE)?.value ?? null;
  return <ResetPassword email={email} ready={await hasPending()} />;
}
