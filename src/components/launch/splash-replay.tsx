"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { LAUNCH } from "@/lib/tokens";
import { SplashLayers, splashClass } from "./homie-pulse";

/** Plays the whole splash screen again, for the style guide. */
export function SplashReplay() {
  const [phase, setPhase] = useState<"play" | "out" | null>(null);
  useEffect(() => {
    if (!phase) return;
    const timer = setTimeout(() => setPhase(phase === "play" ? "out" : null), phase === "play" ? LAUNCH.stay : LAUNCH.leave);
    return () => clearTimeout(timer);
  }, [phase]);
  return (
    <>
      <Button onClick={() => setPhase("play")}>Play the splash screen</Button>
      {phase && createPortal(<div aria-hidden="true" data-phase={phase} className={splashClass}><SplashLayers /></div>, document.body)}
    </>
  );
}
