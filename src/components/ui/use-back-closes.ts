"use client";

import { useEffect, useRef } from "react";

/** Lets the phone's Back button, or a swipe from the edge, close something that fills the screen instead of leaving the page. */
export function useBackCloses(open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const at = location.href;
    let step: "waiting" | "added" | "gone" = "waiting";
    // An extra step in the browser's history, at the same address. Next keeps its own notes on it.
    const timer = setTimeout(() => { history.pushState(null, "", at); step = "added"; }, 0);
    const back = () => { if (step === "added") { step = "gone"; close.current(); } };
    addEventListener("popstate", back);
    return () => {
      clearTimeout(timer);
      removeEventListener("popstate", back);
      // Closed another way, so the extra step goes too. Not after following a link: that would undo it.
      if (step === "added" && location.href === at) history.back();
    };
  }, [open]);
}
