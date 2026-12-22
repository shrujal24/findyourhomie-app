import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { LogoMark, Wordmark } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";
import { CornerBlobs, Underline } from "@/components/welcome/shapes";
import { WelcomeArt } from "@/components/welcome/welcome-art";

export const metadata: Metadata = {
  title: { absolute: "findyourhomie | Good rooms. Better roommates." },
  description: "Find roommates who match your lifestyle, not just your budget.",
};

// Each part of the page fades up just after the one before it.
const after = (step: number): CSSProperties => ({ animationDelay: `${step * 60}ms` });

// One column on phones, where the artwork takes whatever height is left.
// From lg, the words sit on the left and the artwork fills the right.
export default function WelcomePage() {
  return (
    <main className="relative isolate min-h-svh overflow-hidden">
      <CornerBlobs />
      <div className="relative mx-auto flex min-h-svh max-w-6xl flex-col items-center pt-[calc(env(safe-area-inset-top)+48px)] pb-[max(48px,calc(env(safe-area-inset-bottom)+16px))] [@media(max-height:700px)]:pt-[calc(env(safe-area-inset-top)+24px)] [@media(max-height:700px)]:pb-[calc(env(safe-area-inset-bottom)+8px)] lg:grid lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_auto_1fr] lg:justify-items-start lg:gap-x-12 lg:px-12">
        <div className="flex animate-rise items-center gap-2">
          <LogoMark size={48} className="size-11 xs:size-12" />
          <Wordmark className="text-[clamp(1.375rem,6.9vw,1.6875rem)]" />
        </div>

        <h1 className="mt-8 animate-rise px-(--gutter) text-[clamp(var(--text-display),10.25vw,var(--text-hero))] leading-[1.1] font-bold tracking-tight [@media(max-height:700px)]:mt-4 lg:mt-0 lg:px-0" style={after(1)}>
          Good rooms.
          <span className="block whitespace-nowrap text-accent-text">Better roommates.</span>
          <Underline className="mt-1 ml-3 w-1/2 text-accent" />
        </h1>

        <p className="mt-4 max-w-[23rem] animate-rise px-(--gutter) text-center [@media(max-height:700px)]:mt-2 lg:mt-6 lg:px-0 lg:text-left lg:text-lead" style={after(2)}>
          We&apos;re building a better way to find roommates who match your lifestyle, <span className="whitespace-nowrap">not just your budget.</span>
        </p>

        <div className="mt-6 flex min-h-32 w-full flex-1 animate-rise flex-col [@media(max-height:700px)]:mt-3 lg:col-start-2 lg:row-span-full lg:row-start-1 lg:mt-0 lg:self-center" style={after(3)}>
          <WelcomeArt />
        </div>

        <div className="w-full max-w-md animate-rise px-(--gutter) lg:col-start-1 lg:row-start-4 lg:mt-8 lg:max-w-sm lg:px-0" style={after(4)}>
          <div aria-hidden="true" className="flex justify-center gap-3 py-4 [@media(max-height:700px)]:py-3 lg:hidden">
            <span className="size-3 rounded-full bg-primary" />
            <span className="size-3 rounded-full bg-line" />
            <span className="size-3 rounded-full bg-line" />
          </div>
          <div className="px-4 lg:px-0">
            <Link href="/sign-up" className={buttonClass({ size: "lg", full: true })}>
              Get started<ArrowRight size={22} aria-hidden="true" />
            </Link>
          </div>
          <Link href="/log-in" className="mt-2 flex min-h-11 items-center justify-center gap-1 rounded-full">
            I already have an account<span aria-hidden="true">·</span><span className="font-semibold text-primary">Log in</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
