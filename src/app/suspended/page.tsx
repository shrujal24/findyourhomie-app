import { ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LogOutButton } from "@/components/account/log-out-button";
import { HelpForm } from "@/components/legal/help-form";
import { PageTrouble } from "@/components/shell/page-trouble";
import { Skeleton } from "@/components/ui/feedback";
import { call } from "@/lib/call";

export const metadata: Metadata = { title: "Account paused", robots: { index: false } };

export default function SuspendedPage() {
  return <main className="mx-auto grid min-h-dvh max-w-lg content-center px-(--gutter) py-8"><Suspense fallback={<Skeleton className="h-60" />}><Why /></Suspense></main>;
}
async function Why() {
  await connection();
  const answer = await call("my_account");
  if ("problem" in answer) return <PageTrouble problem={answer.problem === "signed_out" ? "signed_out" : "unavailable"} what="this page" />;
  const { suspended } = answer.data as { suspended: string | null };
  if (suspended === null) redirect("/homies");
  return (
    <>
      <ShieldAlert size={40} strokeWidth={1.75} className="text-primary" aria-hidden="true" />
      <h1 className="mt-4 text-display leading-tight font-bold">Your account is paused</h1>
      <p className="mt-3 text-lead">Other people can&apos;t see you, your rooms or your stories right now.</p>
      {suspended && <p className="mt-4 rounded-panel bg-surface-warm p-4 break-words"><strong className="font-semibold">Why:</strong> {suspended}</p>}
      <h2 className="mt-8 mb-3 text-title font-semibold">Think we got it wrong?</h2>
      <HelpForm label="Tell us why" placeholder="Tell us what happened. A person will read it." />
      <div className="mt-8"><LogOutButton /></div>
    </>
  );
}
