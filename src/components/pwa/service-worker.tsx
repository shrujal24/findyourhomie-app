"use client";

import { useEffect } from "react";

/** Registers the offline service worker. Browsers only allow this on HTTPS or localhost. */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch((error) => {
        console.warn("Offline support is unavailable:", error);
      });
      return;
    }
    // In development a leftover worker would serve stale files, so remove it.
    void navigator.serviceWorker.getRegistrations().then((all) => all.forEach((r) => r.unregister()));
  }, []);
  return null;
}
