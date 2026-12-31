"use client";

import { Bell, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useAppState } from "@/components/shell/app-state";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { turnOffPush, usePush } from "./push";
import { useTurnOn } from "./push-offer";

const NOTES = {
  loading: "Checking this phone…",
  unsupported: "This browser can't show them",
  "not-ready": "Coming soon",
  "needs-home": "Add the app to your home screen first",
  blocked: "Blocked. Allow them in your phone's settings",
  off: "Matches, messages and room requests",
  on: "On for this phone",
} as const;

/** Phone notifications in Settings, for this device only. It shows as on only after a real one got through. */
export function PushRow() {
  const push = usePush(), toast = useToast(), { openInstall } = useAppState(), { busy: starting, turnOn } = useTurnOn();
  const [stopping, setStopping] = useState(false);
  const busy = starting || stopping, on = push === "on", works = push === "on" || push === "off";
  async function flip() {
    if (!on) return void turnOn();
    setStopping(true);
    const ok = await turnOffPush();
    setStopping(false);
    toast(ok ? { text: "Notifications are off for this phone." } : { tone: "error", text: "We couldn't turn them off. Check your connection and try again." });
  }
  const inside = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-soft text-ink"><Bell key={String(on)} size={21} className={on ? "animate-swing" : undefined} aria-hidden="true" /></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold">Phone notifications</span><span className="block text-small text-ink-soft">{busy ? (on ? "Turning off…" : "Turning on…") : NOTES[push]}</span></span>
    </>
  );
  const row = "flex min-h-16 w-full items-center gap-4 px-4 py-2 text-left transition focus-visible:-outline-offset-3";
  if (push === "needs-home") return <button type="button" onClick={openInstall} className={cn(row, "hover:bg-surface-soft active:bg-surface-soft")}>{inside}<ChevronRight size={20} className="shrink-0 text-ink-soft" aria-hidden="true" /></button>;
  if (!works) return <div className={row}>{inside}</div>;
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Phone notifications" disabled={busy} onClick={() => void flip()} className={cn(row, "hover:bg-surface-soft active:bg-surface-soft")}>
      {inside}
      <span aria-hidden="true" className={cn("relative h-8 w-13 shrink-0 rounded-full border-2 transition duration-base", on ? "border-primary bg-primary" : "border-line-strong bg-surface", busy && "opacity-60")}>
        <span className={cn("absolute top-1 left-1 size-5 rounded-full transition duration-base ease-spring", on ? "translate-x-5 bg-accent" : "bg-line-strong")} />
      </span>
    </button>
  );
}

/** A nudge above the notifications list, until they are on. */
export function PushNudge() {
  const push = usePush(), { openInstall } = useAppState(), { busy, turnOn } = useTurnOn();
  if (push !== "off" && push !== "needs-home") return null;
  return (
    <section aria-label="Phone notifications" className="mb-4 flex animate-rise items-center gap-4 rounded-card bg-surface-soft p-4">
      <Bell size={24} className="shrink-0 animate-swing text-primary" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-small">{push === "off" ? "Hear about these even when the app is closed." : "Add the app to your home screen to get these on your phone."}</p>
      <Button loading={busy} onClick={() => { if (push === "off") void turnOn(); else openInstall(); }}>{push === "off" ? "Turn on" : "Show me"}</Button>
    </section>
  );
}
