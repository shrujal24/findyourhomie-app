import type { ReactNode } from "react";
import { LAUNCH } from "@/lib/tokens";
import { SplashLayers, splashClass } from "./homie-pulse";
import { AppReady } from "./app-ready";
import { launch } from "./launch";

/**
 * Homie Pulse at launch. It wraps the app in the root layout.
 *
 * The splash is part of the first HTML, but hidden. A small script in the page shows it before anything is
 * drawn, and only on a real launch. It doesn't wait for React, so there is no white flash, no hydration
 * mismatch, and the splash still goes away if the app's own code never arrives.
 */
export function SplashScreen({ children }: { children: ReactNode }) {
  return (
    <>
      {/* The script changes attributes on these two elements before React takes over. */}
      <div id="splash" aria-hidden="true" className={splashClass} suppressHydrationWarning><SplashLayers /></div>
      <div id="app" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: `(${launch})(${JSON.stringify(LAUNCH)})` }} />
        {children}
      </div>
      <AppReady />
    </>
  );
}
