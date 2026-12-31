"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { syncChats } from "@/components/chat/store";

/** Registers the offline service worker. Browsers only allow this on HTTPS or localhost. */
export function ServiceWorker() {
  const router = useRouter();
  // Word from the service worker: something new arrived, or a notification was tapped while the app was open.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const hear = ({ data }: MessageEvent<{ type?: string; url?: string }>) => {
      if (data?.type === "news") void syncChats();
      if (data?.type === "go" && data.url) router.push(data.url);
    };
    navigator.serviceWorker.addEventListener("message", hear);
    return () => navigator.serviceWorker.removeEventListener("message", hear);
  }, [router]);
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
