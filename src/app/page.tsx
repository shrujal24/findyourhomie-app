import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { WelcomeGoogle } from "@/components/account/google";
import { LINK } from "@/components/account/parts";
import { LogoMark, Tagline, Wordmark } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";
import { Intro } from "@/components/welcome/intro";
import { HomiesHouse } from "@/components/welcome/homies-house";
import { COLOR } from "@/lib/tokens";

export const metadata: Metadata = {
  title: { absolute: "findyourhomie | Good rooms. Better roommates." },
  alternates: { canonical: "/" },
  openGraph: { title: "findyourhomie | Good rooms. Better roommates.", description: "Find roommates who match your lifestyle, not just your budget.", url: "/", type: "website", siteName: "findyourhomie", locale: "en_CA" },
  description: "Find roommates who match your lifestyle, not just your budget.",
};

/** The phone's own bars carry on from the top of the picture. */
export const viewport: Viewport = { themeColor: COLOR.ink };

// Phones and tablets: the picture takes whatever height the words and buttons leave.
// From lg: the picture on the left, the words and buttons on the right.
export default function WelcomePage() {
  return (
    <>
    <Intro />
    <main id="welcome" suppressHydrationWarning className="relative flex min-h-svh flex-col overflow-x-clip bg-surface lg:grid lg:grid-cols-[11fr_9fr]">
      <div className="relative isolate flex min-h-56 flex-1 flex-col items-center px-(--gutter) pt-[calc(env(safe-area-inset-top)+24px)] [@media(max-height:700px)]:pt-[calc(env(safe-area-inset-top)+12px)] lg:p-12">
        <div aria-hidden="true" className="welcome-paint absolute inset-0 -z-10" />
        <div className="flex items-center gap-2">
          <LogoMark size={48} className="size-11 rounded-full ring-1 ring-canvas xs:size-12" />
          <div>
            <Wordmark onDark className="block text-[clamp(1.375rem,6.9vw,1.6875rem)]" />
            <Tagline className="mt-1 text-canvas xs:text-small xs:leading-tight" />
          </div>
        </div>
        <HomiesHouse className="mt-3 w-screen flex-1 animate-lift md:w-full md:max-w-2xl lg:mt-12 lg:max-h-[72vh] lg:max-w-3xl" />
      </div>

      <div className="mx-auto w-full max-w-md px-(--gutter) lg:max-w-lg pt-4 pb-[max(16px,env(safe-area-inset-bottom))] text-center lg:self-center lg:px-8 lg:py-12">
        <h1 className="text-[clamp(var(--text-display),9.4vw,var(--text-hero))] leading-[1.1] font-bold tracking-tight [@media(max-height:700px)]:text-display lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
          <span className="text-headline">Good rooms.</span> <span className="block whitespace-nowrap"><span className="gold-marker">Better roommates.</span></span>
        </h1>
        <p className="mt-2 text-balance text-ink-soft [@media(max-height:700px)]:hidden lg:mt-4 lg:block lg:text-lead">Find roommates who match your lifestyle, not just your budget.</p>
        <div className="mt-4 lg:mt-8">
          <WelcomeGoogle />
          <Link href="/sign-up" className={buttonClass({ variant: "raised", size: "lg", full: true })}>Sign up with email</Link>
          <Link href="/log-in" className="mt-1 inline-flex min-h-11 items-center rounded-full px-4 font-display font-semibold text-primary-press underline decoration-line-strong decoration-2 underline-offset-4">Log in with email</Link>
        </div>
        <p className="mt-1 text-caption text-balance text-ink-soft">
          By continuing, you agree to our <Link href="/terms" className={LINK}>Terms of Service</Link> and <Link href="/privacy" className={LINK}>Privacy Policy</Link>.
        </p>
      </div>
    </main>
    </>
  );
}
