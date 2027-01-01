"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { awaitingInstallButton, NEW_VISIT_MS, shouldSuggestInstall } from "./install";
import { InstallSheet } from "./install-sheet";

const WAIT_MS = 5000;
/** The opening animation is longer on a first visit. The page gets a moment of its own after it. */
const AFTER_LAUNCH_MS = 2500;
const CALM_MS = 1500;
/** Never on account forms or onboarding, where it would get in the way of typing. */
const PLACES = ["/", "/homies", "/rooms", "/chats", "/likes", "/stories", "/me"];

/** Offers the app on phones on every visit to the website, 5 seconds after it opens, or as soon after as Android's real install button is ready. It sits in the root layout, so changing page doesn't restart the clock. */
export function InstallPrompt() {
  const pathname = usePathname();
  // Remembers the page it opened on, so the Back button closes it too.
  const [openOn, setOpenOn] = useState<string | null>(null);

  useEffect(() => {
    const phone = window.matchMedia("(pointer: coarse) and (max-width: 767px)");
    let lastTouch = 0, touching = false, timer = 0, openedAt = Date.now(), launching = openedAt, leftAt = 0;
    const down = () => { touching = true; };
    const up = () => { touching = false; lastTouch = Date.now(); };

    // It must not land under a finger, over another sheet, or while someone types.
    const calm = () =>
      !touching && Date.now() - lastTouch > CALM_MS && !document.hidden && phone.matches
      && PLACES.includes(location.pathname)
      && Date.now() - openedAt >= WAIT_MS && Date.now() - launching > AFTER_LAUNCH_MS
      && !document.querySelector("dialog[open]")
      && !document.activeElement?.matches("input, textarea, select");

    function look() {
      if (document.documentElement.dataset.launch !== undefined) launching = Date.now();
      if (!calm() || awaitingInstallButton()) timer = window.setTimeout(look, 250);
      else if (shouldSuggestInstall()) setOpenOn(location.pathname);
    }

    // Coming back to a tab left open for a while is a new visit too.
    const seen = () => { if (document.hidden) leftAt = Date.now(); else if (leftAt && Date.now() - leftAt > NEW_VISIT_MS) { clearTimeout(timer); openedAt = Date.now(); look(); } };
    look();
    document.addEventListener("visibilitychange", seen);
    const events = [["touchstart", down], ["touchend", up], ["touchcancel", up]] as const;
    events.forEach(([name, run]) => addEventListener(name, run, { passive: true, capture: true }));
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", seen);
      events.forEach(([name, run]) => removeEventListener(name, run, { capture: true }));
    };
  }, []);

  return <InstallSheet open={openOn !== null && openOn === pathname} onClose={() => setOpenOn(null)} />;
}
