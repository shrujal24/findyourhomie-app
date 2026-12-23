"use client";

import { useEffect } from "react";

/** Tells the splash screen that the app responds to taps now. */
export function AppReady() {
  useEffect(() => { document.dispatchEvent(new Event("app-ready")); }, []);
  return null;
}
