"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { IDLE, PROBLEMS, type AuthState } from "./problems";
import { RESEND_SECONDS } from "./validate";

type Action = (state: AuthState, form: FormData) => Promise<AuthState>;

/**
 * Runs an account action for a form or a button: one request at a time, a clear loading state, typed
 * text kept after an error, and a friendly message when the connection drops.
 */
export function useAuthAction(action: Action, initial: AuthState = IDLE) {
  const router = useRouter();
  const busy = useRef(false);
  const [leaving, setLeaving] = useState(false);
  const [dismissed, setDismissed] = useState<AuthState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, dispatch, pending] = useActionState(async (previous: AuthState, form: FormData): Promise<AuthState> => {
    try {
      const result = navigator.onLine ? await action(previous, form) : ({ status: "error", problem: "offline" } as const);
      if (result.status === "success" && result.next) {
        setLeaving(true);
        // Google is another site, so it needs a full page load. Our own pages don't.
        if (result.next.startsWith("/")) router.push(result.next);
        else location.assign(result.next);
      }
      return result;
    } catch {
      // The request never got an answer.
      return { status: "error", problem: navigator.onLine ? "unavailable" : "offline" };
    } finally {
      busy.current = false;
    }
  }, initial);

  // Coming back from Google with the browser's Back button restores the page as it was, so the
  // button would still be loading.
  useEffect(() => {
    const restore = (event: PageTransitionEvent) => event.persisted && setLeaving(false);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pageshow", restore);
      // Next keeps recent pages alive but hidden. This runs when the page hides, so coming back finds
      // the button ready again.
      setLeaving(false);
    };
  }, []);

  // After an error, put people in the field that needs fixing. That also makes screen readers read it out.
  useEffect(() => {
    if (state.status === "error" && PROBLEMS[state.problem].field) formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const run = (form = new FormData()) => {
    if (busy.current || leaving) return;
    busy.current = true;
    startTransition(() => dispatch(form));
  };

  const problem = state.status === "error" && !pending && state !== dismissed ? PROBLEMS[state.problem] : null;
  return {
    run,
    /** Spread on the <form>. "post" keeps a password out of the address bar if it's sent before the page is ready. */
    form: {
      ref: formRef,
      // An error goes away as soon as someone starts fixing it.
      onInput: () => setDismissed(state),
      method: "post" as const,
      noValidate: true,
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        run(new FormData(event.currentTarget));
      },
    },
    /** Stays on until the next page appears, so the button never flashes back. */
    loading: pending || leaving,
    done: state.status === "success" && !pending,
    /** Finished and on the way to one of our own pages, so the button can show a tick. */
    finished: state.status === "success" && !pending && leaving && state.next?.startsWith("/") === true,
    /** Message for one field, for TextField's `error`. */
    errorFor: (field: "email" | "password" | "code") => (problem?.field === field ? problem.message : undefined),
    /** Message for the whole form. */
    error: problem && problem.field === null ? problem.message : undefined,
    /** Trying again won't help: they need a new code. */
    expired: state.status === "error" && state.problem === "start_again" && !pending,
  };
}

/** Counts down to when another code can be sent. Uses the clock, so it stays right after the phone sleeps. */
export function useResendTimer() {
  const [until, setUntil] = useState<number | null>(null);
  const [left, setLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    const end = until ?? Date.now() + RESEND_SECONDS * 1000;
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [until]);

  return { left, restart: () => { setLeft(RESEND_SECONDS); setUntil(Date.now() + RESEND_SECONDS * 1000); } };
}
