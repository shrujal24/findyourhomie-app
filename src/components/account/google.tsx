"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { GoogleMark } from "@/components/brand/google-mark";
import { continueWithGoogle } from "@/lib/auth/actions";
import { isProblem, PROBLEMS } from "@/lib/auth/problems";
import { useAuthAction } from "@/lib/auth/use-auth-action";
import { cn } from "@/lib/cn";
import { FormError, SubmitButton } from "./parts";

/** `from` is the page that explains it if Google sends them back without signing in. */
export function Google({ from, google, blocked = false, className }: { from: string; google: ReturnType<typeof useAuthAction>; blocked?: boolean; className?: string }) {
  const start = () => {
    if (blocked) return;
    const form = new FormData();
    form.set("from", from);
    google.run(form);
  };
  return (
    <>
      <SubmitButton auth={google} blocked={blocked} glass icon={<GoogleMark />} onClick={start}>Continue with Google</SubmitButton>
      {google.error ? <FormError message={google.error} /> : !google.loading && <Suspense><GoogleProblem /></Suspense>}
      <div className={cn("flex items-center gap-3 text-small text-ink-soft", className ?? "my-6")}><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
    </>
  );
}

/** Google's answer arrives in the address, after a trip to another site. */
function GoogleProblem() {
  const problem = useSearchParams().get("problem");
  return isProblem(problem) ? <FormError message={PROBLEMS[problem].message} /> : null;
}

/** The same button on the welcome screen, where there is no form beside it. */
export function WelcomeGoogle() {
  const google = useAuthAction(continueWithGoogle);
  return <Google from="/sign-up" google={google} className="my-3 md:my-4" />;
}
