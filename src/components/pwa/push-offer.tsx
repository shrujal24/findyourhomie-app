"use client";

import { BellRing } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useChats } from "@/components/chat/store";
import { askAfterLogin, takeOffer, turnOnPush, usePush } from "./push";

const PLACES = ["/homies", "/rooms", "/chats", "/likes", "/stories", "/me"];

/** Turning notifications on from anywhere, with the same words each time. */
export function useTurnOn() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function turnOn() {
    setBusy(true);
    const answer = await turnOnPush();
    setBusy(false);
    if (answer === "on") toast({ tone: "success", text: "Notifications are on." });
    if (answer === "failed") toast({ tone: "error", text: navigator.onLine ? "We couldn't turn them on. Please try again." : "You're offline. Check your connection and try again." });
    if (answer === "blocked") toast({ text: "Notifications are blocked. You can allow them in your phone's settings." });
    return answer;
  }
  return { busy, turnOn };
}

/** Only signed-out people see these, so whoever opens the app next has just logged in. */
const SIGNED_OUT = ["/", "/log-in", "/sign-up"];
export function LoginWatch() {
  const pathname = usePathname();
  useEffect(() => { if (SIGNED_OUT.includes(pathname)) askAfterLogin(); }, [pathname]);
  return null;
}

const WORDS = {
  login: { title: "Turn on notifications?", yes: "Yes, turn on", no: "No, thanks", body: "Know right away when you get a match, a message or a room request, even when the app is closed. Your phone will ask you to allow it." },
  reply: { title: "Want to know when they reply?", yes: "Turn on notifications", no: "Not now", body: "We'll tell you about matches, messages and room requests, even when the app is closed. You can turn this off in Settings." },
};

/** Asks once after every login, while they are off (Shrujal's choice). Someone who stays logged in is asked again after a match or a room request, at most every two weeks. */
export function PushOffer() {
  const pathname = usePathname(), push = usePush(), { me } = useChats(), { busy, turnOn } = useTurnOn();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [why, setWhy] = useState<keyof typeof WORDS>("login"), words = WORDS[why];
  useEffect(() => {
    if (push !== "off" || !me) return;
    let touched = 0;
    const touch = () => { touched = Date.now(); };
    addEventListener("pointerdown", touch, true);
    // It must not land under a finger, over another sheet, or while someone types.
    const timer = setInterval(() => {
      if (Date.now() - touched < 1500 || document.hidden || document.documentElement.dataset.launch !== undefined || !PLACES.includes(location.pathname) || document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea, select")) return;
      const reason = takeOffer();
      if (reason) { setWhy(reason); setOpenOn(location.pathname); }
    }, 700);
    return () => { clearInterval(timer); removeEventListener("pointerdown", touch, true); };
  }, [push, me]);
  const close = () => setOpenOn(null);
  return (
    <BottomSheet
      open={openOn !== null && openOn === pathname} onClose={close} title={words.title} glass
      footer={<><Button full size="lg" loading={busy} icon={<BellRing size={20} className="animate-swing" aria-hidden="true" />} onClick={async () => { await turnOn(); close(); }}>{words.yes}</Button><Button variant="ghost" full className="mt-2" disabled={busy} onClick={close}>{words.no}</Button></>}
    >
      <p>{words.body}</p>
    </BottomSheet>
  );
}
