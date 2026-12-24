"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { awaitingInstallButton, shouldSuggestInstall } from "./install";
import { InstallSheet } from "./install-sheet";

const WAIT_MS = 10_000;
const CALM_MS = 1500;
/** Never on account forms or onboarding, where it would get in the way of typing. */
const PLACES = ["/", "/homies", "/rooms", "/chats", "/stories", "/me"];

/** Offers the app on phones, 10 seconds after the site opens, or as soon after as Android's real install button is ready. It sits in the root layout, so changing page doesn't restart the clock. */
export function InstallPrompt() {
  const pathname = usePathname();
  // Remembers the page it opened on, so the Back button closes it too.
  const [openOn, setOpenOn] = useState<string | null>(null);

  useEffect(() => {
    const phone = window.matchMedia("(pointer: coarse) and (max-width: 767px)");
    let lastTouch = 0, touching = false, timer = 0;
    const down = () => { touching = true; };
    const up = () => { touching = false; lastTouch = Date.now(); };

    // It must not land under a finger, over another sheet, or while someone types.
    const calm = () =>
      !touching && Date.now() - lastTouch > CALM_MS && !document.hidden && phone.matches
      && PLACES.includes(location.pathname)
      && document.documentElement.dataset.launch === undefined
      && !document.querySelector("dialog[open]")
      && !document.activeElement?.matches("input, textarea, select");

    function look() {
      if (!calm() || awaitingInstallButton()) timer = window.setTimeout(look, 500);
      else if (shouldSuggestInstall()) setOpenOn(location.pathname);
    }

    timer = window.setTimeout(look, WAIT_MS);
    const events = [["touchstart", down], ["touchend", up], ["touchcancel", up]] as const;
    events.forEach(([name, run]) => addEventListener(name, run, { passive: true, capture: true }));
    return () => {
      clearTimeout(timer);
      events.forEach(([name, run]) => removeEventListener(name, run, { capture: true }));
    };
  }, []);

  return <InstallSheet open={openOn !== null && openOn === pathname} onClose={() => setOpenOn(null)} />;
}
