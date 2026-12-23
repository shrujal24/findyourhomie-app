import { ArrowRight, House, Sparkles, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { LogoMark, Tagline, Wordmark } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";
import { CornerShapes, Sparks, Underline } from "@/components/welcome/shapes";
import { WelcomeArt } from "@/components/welcome/welcome-art";

export const metadata: Metadata = {
  title: { absolute: "findyourhomie | Good rooms. Better roommates." },
  description: "Find roommates who match your lifestyle, not just your budget.",
};

const BENEFITS = [
  { icon: UsersRound, text: "People-first matching", tone: "text-primary" },
  { icon: Sparkles, text: "Lifestyle compatibility", tone: "text-accent-text" },
  { icon: House, text: "Rooms that fit your vibe", tone: "text-primary" },
];

// Each part moves up just after the one before it, all within 600 ms. The logo is still and the
// headline and artwork don't fade, so the page never starts out blank.
const after = (step: number): CSSProperties => ({ animationDelay: `${step * 30}ms` });

// Phones and tablets: one column, where the artwork takes whatever height is left.
// From lg: a header, then words (45%) beside the artwork (55%), framed by waves in the corners.
export default function WelcomePage() {
  return (
    <main className="relative min-h-svh overflow-hidden lg:bg-[url(/welcome/desktop-waves.svg)] lg:bg-[length:100%_100%]">
      <CornerShapes />
      <div className="relative mx-auto flex min-h-svh max-w-[96rem] flex-col items-center pt-[calc(env(safe-area-inset-top)+48px)] pb-[max(48px,calc(env(safe-area-inset-bottom)+16px))] [@media(max-height:700px)]:pt-[calc(env(safe-area-inset-top)+24px)] [@media(max-height:700px)]:pb-[calc(env(safe-area-inset-bottom)+8px)] lg:px-12 lg:pt-6 lg:pb-12 3xl:max-w-[106rem]">
        <header className="flex items-center justify-center lg:w-full lg:justify-between">
          <div className="flex items-center gap-2">
            <LogoMark size={48} className="size-11 xs:size-12" />
            <div>
              <Wordmark className="block text-[clamp(1.375rem,6.9vw,1.6875rem)]" />
              <Tagline className="mt-1 xs:text-small xs:leading-tight" />
            </div>
          </div>
          <nav aria-label="Account" className="hidden gap-3 lg:flex">
            <Link href="/log-in" className={buttonClass({ variant: "secondary" })}>Log in</Link>
            <Link href="/sign-up" className={buttonClass()}>Get started</Link>
          </nav>
        </header>

        <div className="flex w-full flex-1 flex-col items-center lg:grid lg:grid-cols-[9fr_11fr] lg:grid-rows-[1fr_auto_auto_auto_auto_1fr] lg:justify-items-start">
          <div className="lg:row-start-2">
            <p className="mx-auto mt-6 flex w-fit animate-rise items-center gap-2 rounded-full bg-sage px-3 py-1 text-caption font-medium md:gap-3 md:px-4 md:py-2 md:text-small [@media(max-height:700px)]:mt-3 lg:mx-0 lg:mt-0 lg:mb-6" style={after(0)}>
              Roommates<Dot />Rooms<Dot />Community
            </p>
            <h1 className="relative mt-4 animate-lift px-(--gutter) text-[clamp(var(--text-display),10.25vw,var(--text-hero))] leading-[1.1] font-bold tracking-tight max-md:[@media(max-height:600px)]:text-display md:text-[clamp(3rem,7vw,3.5rem)] [@media(max-height:700px)]:mt-2 lg:mt-0 lg:px-0 lg:text-[clamp(3rem,5vw,5rem)] lg:leading-[1.05] lg:tracking-[-0.035em] 3xl:text-[min(5vw,5.5rem)]" style={after(1)}>
              Good rooms.
              <span className="block whitespace-nowrap text-accent-text">Better roommates.</span>
              <Sparks className="absolute top-[0.35em] right-(--gutter) w-[0.8em] text-accent lg:top-[0.2em] lg:right-0" />
              <Underline className="mt-2 ml-4 w-[55%] text-accent lg:w-[45%]" />
            </h1>
          </div>

          <p className="mt-4 max-w-[20rem] animate-rise px-(--gutter) text-center md:max-w-md md:text-lead [@media(max-height:700px)]:mt-2 lg:row-start-3 lg:px-0 lg:text-left lg:text-[clamp(var(--text-lead),1.6vw,var(--text-heading))] lg:leading-normal" style={after(2)}>
            Find roommates who match your <span className="whitespace-nowrap">lifestyle, not just your budget.</span>
          </p>

          <div className="mt-6 flex min-h-32 w-full flex-1 animate-lift flex-col [@media(max-height:700px)]:mt-3 lg:col-start-2 lg:row-span-full lg:row-start-1 lg:mt-0 lg:self-center lg:pl-8" style={after(3)}>
            <WelcomeArt />
          </div>

          <div className="mt-6 w-full max-w-md animate-rise px-(--gutter) [@media(max-height:700px)]:mt-3 lg:col-start-1 lg:row-start-4 lg:mt-8 lg:flex lg:gap-4 lg:px-0" style={after(4)}>
            <div className="px-4 lg:flex-[3] lg:px-0">
              <Link href="/sign-up" className={`group ${buttonClass({ size: "lg", full: true })}`}>
                Get started<ArrowRight size={22} aria-hidden="true" className="transition-transform duration-fast group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="hidden lg:block lg:flex-[2]">
              <Link href="/log-in" className={buttonClass({ variant: "secondary", size: "lg", full: true })}>Log in</Link>
            </div>
            <Link href="/log-in" className="mt-2 flex min-h-11 items-center justify-center gap-1 rounded-full lg:hidden">
              I already have an account<span aria-hidden="true">·</span><span className="font-semibold text-primary">Log in</span>
            </Link>
          </div>

          <ul className="mt-12 hidden w-full max-w-md animate-rise grid-cols-3 divide-x divide-line text-center lg:row-start-5 lg:grid [@media(max-height:700px)]:mt-8" style={after(5)}>
            {BENEFITS.map(({ icon: Icon, text, tone }) => (
              <li key={text} className="flex flex-col items-center gap-2 px-3 font-display text-small font-medium text-balance">
                <Icon size={28} strokeWidth={1.75} aria-hidden="true" className={tone} />{text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

function Dot() {
  return <span aria-hidden="true" className="size-1 rounded-full bg-primary" />;
}
