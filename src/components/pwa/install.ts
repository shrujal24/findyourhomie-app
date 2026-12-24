"use client";

import { useSyncExternalStore } from "react";

/** Chrome and Edge fire this event; it is not in TypeScript's DOM types yet. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * ios and ios-chrome: guided steps, since no browser on iPhone lets a website install itself. in-app: opened inside Instagram etc., which cannot install.
 * native: the browser gave us an install prompt. manual: use the browser menu.
 */
export type InstallMode = "ios" | "ios-chrome" | "in-app" | "native" | "manual" | "installed";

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
  if (/iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1)) return ua.includes("CriOS") ? "ios-chrome" : "ios";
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

const QUIET_KEY = "fyh-install-quiet-until";

/** Stops us suggesting it again for a while. False when private browsing blocks storage. */
export function quietInstall(days: number) {
  try {
    const until = Math.max(Number(localStorage.getItem(QUIET_KEY)), Date.now() + days * 86_400_000);
    localStorage.setItem(QUIET_KEY, String(until));
    return true;
  } catch {
    return false;
  }
}

/**
 * True while an Android browser that has a real install button hasn't unlocked it. Chrome wants a tap and some
 * time on the page first. It stays true when the app is already installed, so nobody is asked twice.
 */
export function awaitingInstallButton() {
  return getMode() === "manual" && "onbeforeinstallprompt" in window;
}

/** True at most once every 7 days, and never inside the installed app. */
export function shouldSuggestInstall() {
  if (getMode() === "installed") return false;
  try {
    if (Number(localStorage.getItem(QUIET_KEY)) > Date.now()) return false;
  } catch {
    return false;
  }
  return quietInstall(7);
}
