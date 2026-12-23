"use client";

import { ArrowLeft, ArrowRight, Check, CircleAlert, House, MessageCircleHeart, UsersRound } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, buttonClass, Dots } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { Sparks } from "@/components/welcome/shapes";
import { cn } from "@/lib/cn";
import { useResendTimer, type useAuthAction } from "@/lib/auth/use-auth-action";

// The invisible ::after makes a link inside a sentence as easy to tap as a button.
const EASY_TAP = "relative font-semibold whitespace-nowrap underline underline-offset-2 after:absolute after:-inset-x-1.5 after:-inset-y-3.5";
export const LINK = `${EASY_TAP} text-primary`;

type Running = ReturnType<typeof useAuthAction>;

/** `expressive` adds the coral full stop. Only for emotional headings, never for functional ones. */
export function ScreenHeading({ title, expressive = false, sparks = false, children }: { title: string; expressive?: boolean; sparks?: boolean; children?: ReactNode }) {
  return (
    <div className="mb-6 animate-lift">
      <h1 className="relative w-fit text-[clamp(var(--text-display),9.2vw,2.25rem)] leading-[1.1] font-bold tracking-tight">
        {title}{expressive && <span className="text-accent-text">.</span>}
        {sparks && <Sparks className="absolute bottom-[0.72em] left-[calc(100%-0.1em)] w-[0.7em] text-accent" />}
      </h1>
      {children && <p className="mt-3 text-pretty text-ink-soft">{children}</p>}
    </div>
  );
}

const ABOUT = [
  { icon: UsersRound, label: "Roommates", tone: "text-primary" },
  { icon: House, label: "Rooms", tone: "text-accent-text" },
  { icon: MessageCircleHeart, label: "Community", tone: "text-primary" },
];

/** What findyourhomie is about. Something to read, not filters, so nothing here looks pressable. */
export function AboutChips() {
  return (
    <ul aria-label="What you'll find" className="mb-6 flex flex-wrap justify-center gap-x-1 gap-y-2 sm:gap-x-2">
      {ABOUT.map(({ icon: Icon, label, tone }) => (
        <li key={label} className="glass-soft inline-flex min-h-10 items-center justify-center gap-1 rounded-field px-2 font-display text-small font-semibold tracking-tight whitespace-nowrap xs:grow sm:gap-2 sm:tracking-normal">
          <Icon size={18} strokeWidth={2.25} aria-hidden="true" className={cn("size-4 shrink-0 sm:size-4.5", tone)} />{label}
        </li>
      ))}
    </ul>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-6 -ml-1 inline-flex min-h-11 items-center gap-2 rounded-full pr-2 font-display font-semibold text-primary-press">
      <ArrowLeft size={20} aria-hidden="true" />{children}
    </Link>
  );
}

/**
 * Submits a form. It stays focusable while it works, so keyboard and screen reader users keep their
 * place, and useAuthAction ignores extra taps.
 */
export function SubmitButton({ auth, blocked = false, glass = false, icon, children, ...rest }: { auth: Pick<Running, "loading" | "finished">; blocked?: boolean; glass?: boolean; icon?: ReactNode; children: ReactNode; onClick?: () => void }) {
  const busy = auth.loading;
  const sign = auth.finished ? <Check size={22} strokeWidth={3} aria-hidden="true" className="animate-tick" /> : busy ? <Dots /> : (icon ?? <ArrowRight size={22} aria-hidden="true" className="transition-transform duration-fast group-hover:translate-x-1" />);
  const slot = <span className="grid size-5 place-items-center">{sign}</span>;
  return (
    <button
      type={rest.onClick ? "button" : "submit"}
      aria-busy={busy || undefined}
      aria-disabled={busy || blocked || undefined}
      className={cn(
        "group active:duration-instant aria-disabled:cursor-not-allowed aria-disabled:active:scale-100",
        blocked && !busy && "opacity-45",
        glass
          ? "glass-soft inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-6 font-display font-semibold shadow-sticker transition duration-fast ease-spring select-none hover:bg-surface active:scale-[0.97]"
          : buttonClass({ variant: "raised", size: "lg", full: true }),
      )}
      {...rest}
    >
      {/* The dots and tick take the place of the icon or arrow, so the label never moves. */}
      {icon && slot}
      {children}
      {!icon && slot}
      <span role="status" className="sr-only">{auth.finished ? "Done" : busy ? "Please wait" : ""}</span>
    </button>
  );
}

/** Something wrong with the whole request, shown under the button that caused it so the button stays put. */
export function FormError({ message, action }: { message?: string; action?: { href: string; label: string } }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (message) ref.current?.scrollIntoView({ block: "nearest" }); }, [message]);
  if (!message) return null;
  return (
    <div ref={ref} role="alert" className="mt-3 flex animate-rise scroll-mb-6 gap-2 rounded-field bg-surface-warm p-3 text-small">
      <CircleAlert size={20} aria-hidden="true" className="shrink-0 text-danger" />
      <p>
        {message}
        {action && <Fragment> <Link href={action.href} className={EASY_TAP}>{action.label}</Link></Fragment>}
      </p>
    </div>
  );
}

/** For someone who arrives without having started, or who took too long. */
export function StartAgain({ children, href, label }: { children: ReactNode; href: string; label: string }) {
  return (
    <div className="animate-rise">
      <ScreenHeading title="Let's try that again">{children}</ScreenHeading>
      <Link href={href} className={buttonClass({ variant: "raised", size: "lg", full: true })}>{label}</Link>
    </div>
  );
}

export function ResendCode({ auth }: { auth: Running }) {
  const { left, restart } = useResendTimer();
  const waiting = left > 0;
  return (
    <div className="mt-4 flex flex-col items-center">
      <Button variant="ghost" loading={auth.loading} disabled={waiting} onClick={() => { auth.run(); restart(); }} className="tabular-nums disabled:opacity-100 disabled:text-ink-soft">
        {waiting ? `Send a new code in ${left}s` : "Send a new code"}
      </Button>
      <p role="status" className="min-h-5 text-center text-small text-ink-soft">{auth.done && "Request received. Use the newest code you get."}</p>
      <FormError message={auth.error} />
    </div>
  );
}

/** `className` holds the height of the finished screen, so the skyline below stays still when it arrives. */
export function ScreenSkeleton({ title, back = false, className }: { title: string; back?: boolean; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={className}>
      {back && <div className="mb-6 h-11" />}
      <ScreenHeading title={title} />
      <Skeleton className="mt-12 h-14" />
      <Skeleton className="mt-12 h-14 rounded-full" />
    </div>
  );
}

/**
 * Next keeps recently visited pages alive but hidden, which would bring back an old code or a finished
 * step. This starts its contents from scratch each time the page is hidden.
 */
export function Fresh({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((v) => v + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}

/** Puts the cursor in the first field whenever the page or step appears. */
export function useFocusOnShow() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return ref;
}
