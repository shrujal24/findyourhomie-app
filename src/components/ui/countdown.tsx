"use client";

import { Clock } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import type { TimeLeft } from "@/lib/types";

// One shared clock for every countdown on the page.
let now = 0;
let openedAt = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function tick() {
  now = Date.now();
  openedAt ||= now;
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) timer = setInterval(tick, 10_000);
  tick();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(timer);
  };
}

const MINUTE = 60_000;
const WINDOW = 48 * 60;
const URGENT = 4 * 60;

/** Minutes left. Samples count down from when the app opened. Until the clock starts, a real one shows the full time. */
function useMinutesLeft(time: TimeLeft) {
  const read = () => ("until" in time ? (now ? Math.ceil((Date.parse(time.until) - now) / MINUTE) : WINDOW) : time.minutesLeft - Math.floor((now - openedAt) / MINUTE));
  return Math.max(0, useSyncExternalStore(subscribe, read, () => ("until" in time ? WINDOW : time.minutesLeft)));
}

/** Time left to answer a room request, out of 48 hours. Turns coral in the last 4. */
export function Countdown({ time }: { time: TimeLeft }) {
  const left = useMinutesLeft(time);
  const urgent = left <= URGENT;
  return (
    <div>
      <p className="flex items-center gap-2 text-small font-semibold tabular-nums">
        <Clock size={17} className={urgent ? "text-accent" : "text-primary"} aria-hidden="true" />
        {left === 0 ? "Time's up" : `${Math.floor(left / 60)}h ${left % 60}m left`}
        {urgent && left > 0 && <span className="rounded-full bg-accent-fill px-2 py-1 text-caption font-bold text-on-accent">Ending soon</span>}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-soft" aria-hidden="true">
        <div className={cn("h-full rounded-full", urgent ? "bg-accent" : "bg-primary")} style={{ width: `${Math.max(2, (left / WINDOW) * 100)}%` }} />
      </div>
    </div>
  );
}
