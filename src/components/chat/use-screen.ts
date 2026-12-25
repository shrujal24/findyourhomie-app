"use client";

import { useEffect, type RefObject } from "react";

/**
 * Keeps a full-screen panel inside the part of the phone's screen that the keyboard leaves free. iPhones slide the
 * page up instead of making it shorter, so without this the header would leave and the message box could hide.
 */
export function useScreen(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const view = window.visualViewport, el = ref.current;
    if (!view || !el) return;
    const fit = () => {
      // Zoomed in: leave the page alone.
      if (view.scale > 1.05) return;
      el.style.setProperty("--view-h", `${view.height}px`);
      el.style.setProperty("--view-y", `${view.offsetTop}px`);
      el.toggleAttribute("data-keyboard", window.innerHeight - view.height > 120);
    };
    fit();
    view.addEventListener("resize", fit);
    view.addEventListener("scroll", fit);
    return () => { view.removeEventListener("resize", fit); view.removeEventListener("scroll", fit); };
  }, [ref]);
}
