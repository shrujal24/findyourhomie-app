"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Holds back things nobody sees yet, such as closed sheets, until the screen has settled. That way the first screen has less
 * to start up. `now` brings them in at once, for someone who taps before then. Their code still comes with the page, so a tap works on a bad connection too.
 */
export function WhenIdle({ now = false, children }: { now?: boolean; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  if (now && !ready) setReady(true);
  useEffect(() => {
    if (ready) return;
    // Safari has no requestIdleCallback.
    const idle = typeof window.requestIdleCallback === "function", show = () => setReady(true);
    const id = idle ? window.requestIdleCallback(show, { timeout: 2000 }) : window.setTimeout(show, 600);
    return () => { if (idle) window.cancelIdleCallback(id); else clearTimeout(id); };
  }, [ready]);
  return ready ? children : null;
}
