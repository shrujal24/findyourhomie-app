"use client";

import { useSyncExternalStore } from "react";

/** Chrome and Edge fire this event; it is not in TypeScript's DOM types yet. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * ios: guided steps. in-app: opened inside Instagram etc., which cannot install.
 * native: the browser gave us an install prompt. manual: use the browser menu.
 */
export type InstallMode = "ios" | "in-app" | "native" | "manual" | "installed";

let promptEvent: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

// The event can fire before any component mounts, so listen as soon as this file loads.
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    promptEvent = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    installed = true;
    notify();
  });
}

function getMode(): InstallMode {
  const nav = navigator as Navigator & { standalone?: boolean };
  if (installed || nav.standalone || window.matchMedia("(display-mode: standalone)").matches) return "installed";
  const ua = navigator.userAgent;
  if (/Instagram|FBAN|FBAV/.test(ua)) return "in-app";
  // iPads report themselves as Macs, but Macs have no touch screen.
  if (/iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1)) return "ios";
  return promptEvent ? "native" : "manual";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useInstallMode(): InstallMode {
  return useSyncExternalStore(subscribe, getMode, () => "manual" as const);
}

/** Opens the browser's own install dialog. Each event can only be used once. */
export async function promptInstall() {
  const event = promptEvent;
  if (!event) return;
  promptEvent = null;
  await event.prompt();
  await event.userChoice;
  notify();
}

const SEEN_KEY = "fyh-install-suggested";

/** True only the first time, and never once the app is installed. */
export function shouldSuggestInstall() {
  if (getMode() === "installed") return false;
  try {
    if (localStorage.getItem(SEEN_KEY)) return false;
    localStorage.setItem(SEEN_KEY, "1");
    return true;
  } catch {
    return false; // Private browsing can block storage.
  }
}
