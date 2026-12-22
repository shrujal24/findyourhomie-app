"use client";

import { ArrowLeft, Check, CircleAlert } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, buttonClass, Dots } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import { useResendTimer, type useAuthAction } from "@/lib/auth/use-auth-action";

// The invisible ::after makes a link inside a sentence as easy to tap as a button.
const EASY_TAP = "relative font-semibold whitespace-nowrap underline underline-offset-2 after:absolute after:-inset-x-1.5 after:-inset-y-3.5";
export const LINK = `${EASY_TAP} text-primary`;

type Running = ReturnType<typeof useAuthAction>;

/** `expressive` adds the coral full stop. Only for emotional headings, never for functional ones. */
export function ScreenHeading({ title, expressive = false, children }: { title: string; expressive?: boolean; children?: ReactNode }) {
  return (
    <div className="mb-6 animate-lift">
      <h1 className="text-[clamp(var(--text-display),9.2vw,2.25rem)] leading-[1.1] font-bold tracking-tight">
        {title}{expressive && <span className="text-accent-text">.</span>}
      </h1>
      {children && <p className="mt-3 text-pretty text-ink-soft">{children}</p>}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="mb-6 -ml-1 inline-flex min-h-11 items-center gap-2 rounded-full pr-2 font-display font-semibold text-primary">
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
  const sign = auth.finished ? <Check size={22} strokeWidth={3} aria-hidden="true" className="animate-tick" /> : busy ? <Dots /> : null;
  return (
    <button
      type={rest.onClick ? "button" : "submit"}
      aria-busy={busy || undefined}
      aria-disabled={busy || blocked || undefined}
      className={cn(
        "active:duration-instant aria-disabled:cursor-not-allowed aria-disabled:active:scale-100",
        blocked && !busy && "opacity-45",
        glass
          ? "glass-soft inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-6 font-display font-semibold transition duration-fast select-none hover:bg-surface active:scale-[0.97]"
          : buttonClass({ size: "lg", full: true }),
      )}
      {...rest}
    >
      {/* The dots and tick take the icon's place, or sit beside the label without pushing it. */}
      {icon && <span className="grid size-5 place-items-center">{sign ?? icon}</span>}
      <span className="relative">
        {!icon && sign && <span className="absolute inset-y-0 right-full mr-3 flex items-center">{sign}</span>}
        {children}
      </span>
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
      <Link href={href} className={buttonClass({ size: "lg", full: true })}>{label}</Link>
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

export function ScreenSkeleton({ title, back = false }: { title: string; back?: boolean }) {
  return (
    <div role="status" aria-label="Loading">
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
