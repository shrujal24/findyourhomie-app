"use client";

import { useSyncExternalStore } from "react";
import { dropPhone, savePhone } from "@/lib/push-actions";

/**
 * Phone notifications on this device. "needs-home": iPhones only allow them once the app is on the home screen.
 * "not-ready": our server has no signing key yet, so we don't offer what we can't do. "blocked": they said no before, and only the phone's own settings can change that.
 */
export type PushState = "loading" | "unsupported" | "not-ready" | "needs-home" | "blocked" | "off" | "on";

let state: PushState = "loading", started = false;
const listeners = new Set<() => void>();
function set(next: PushState) { state = next; listeners.forEach((tell) => tell()); }

/** Gives up after a while: with no service worker, as in development, the browser would wait for ever. */
const worker = () => Promise.race([navigator.serviceWorker.ready, new Promise<null>((done) => setTimeout(done, 6_000, null))]);
const current = async () => (await worker())?.pushManager.getSubscription() ?? null;

let key: string | null = null;
/** Our public key. Asked for ahead of time, since a phone only shows its question straight after a tap. */
async function ourKey() {
  key ??= await fetch("/push-key", { cache: "no-store", signal: AbortSignal.timeout(10_000) }).then((r) => r.json() as Promise<{ key: string | null }>).then((r) => r.key, () => null);
  return key;
}

async function look() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    const touchApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
    return set(touchApple && !window.matchMedia("(display-mode: standalone)").matches ? "needs-home" : "unsupported");
  }
  if (Notification.permission === "denied") return set("blocked");
  if (!(await ourKey())) return set("not-ready");
  if (Notification.permission === "default") return set("off");
  set((await current().catch(() => null)) ? "on" : "off");
}
function subscribe(tell: () => void) {
  listeners.add(tell);
  if (!started) { started = true; void look(); }
  return () => { listeners.delete(tell); };
}
export const usePush = () => useSyncExternalStore(subscribe, () => state, () => "loading" as const);

const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
/** Whether this phone was set up with the key we use now. */
const sameKey = (had: PushSubscription, key: Uint8Array) => {
  const old = had.options.applicationServerKey && new Uint8Array(had.options.applicationServerKey);
  return !old || (old.length === key.length && old.every((b, i) => b === key[i]));
};
async function join(hello: boolean) {
  const key = await ourKey(), ready = key && (await worker());
  if (!key || !ready) return false;
  const ours = bytes(key);
  let phone = await ready.pushManager.getSubscription();
  if (phone && !sameKey(phone, ours)) { await phone.unsubscribe(); phone = null; }
  phone ??= await ready.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ours });
  if (await savePhone(phone.toJSON(), hello)) return true;
  if (hello) await phone.unsubscribe();
  return false;
}

/** Call it straight from a tap: phones ignore the question otherwise. "later" when they closed it without choosing. */
export async function turnOnPush(): Promise<"on" | "blocked" | "later" | "failed"> {
  try {
    const answer = await Notification.requestPermission();
    if (answer !== "granted") { set(answer === "denied" ? "blocked" : "off"); return answer === "denied" ? "blocked" : "later"; }
    const ok = await join(true);
    set(ok ? "on" : "off");
    return ok ? "on" : "failed";
  } catch { set("off"); return "failed"; }
}
/** False when our server couldn't be told, so it stays on. */
export async function turnOffPush(): Promise<boolean> {
  try {
    const phone = await current();
    if (phone) { if (!(await dropPhone(phone.endpoint))) return false; await phone.unsubscribe(); }
    set("off");
    return true;
  } catch { return false; }
}

/** Phones change their address now and then, and the next person to log in here must not get the last one's news. */
let kept: string | null = null;
export async function keepPush(me: string) {
  if (kept === me || !("Notification" in window) || Notification.permission !== "granted" || !("PushManager" in window)) return;
  kept = me;
  try { if ((await current()) && !(await join(false))) kept = null; } catch { kept = null; }
}
/** Before logging out. It never holds that up for long. */
export async function leavePush() {
  kept = null;
  if (!("PushManager" in window) || !("Notification" in window) || Notification.permission !== "granted") return;
  await Promise.race([turnOffPush(), new Promise((done) => setTimeout(done, 2_500))]);
}

const QUIET_KEY = "fyh-push-quiet-until", QUIET_DAYS = 14;
let wanted = false;
/** Something worth hearing about has just begun, such as a match or a room request. `PushOffer` waits for a calm moment to ask. */
export function offerPush() { wanted = true; }
/** Why to ask right now, or null. Counts as asked, so call it only when the question really opens. */
export function takeOffer(): "login" | "reply" | null {
  if (state !== "off") return null;
  try {
    const login = !localStorage.getItem(ASKED_KEY);
    if (!login) {
      if (!wanted) return null;
      wanted = false;
      if (Notification.permission !== "default" || Number(localStorage.getItem(QUIET_KEY)) > Date.now()) return null;
    }
    localStorage.setItem(QUIET_KEY, String(Date.now() + QUIET_DAYS * 86_400_000));
    askedPush();
    return login ? "login" : "reply";
  } catch { return null; }
}

/** Set once someone has been asked since they logged in. The pages for signed-out people clear it, so every login asks again. */
const ASKED_KEY = "fyh-push-asked";
export function askedPush() { try { localStorage.setItem(ASKED_KEY, "1"); } catch { /* Private browsing: nothing to remember. */ } }
export function askAfterLogin() { try { localStorage.removeItem(ASKED_KEY); } catch { /* As above. */ } }
