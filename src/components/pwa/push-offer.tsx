"use client";

import { BellRing } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { takeOffer, turnOnPush, usePush } from "./push";

const PLACES = ["/homies", "/rooms", "/chats", "/stories", "/me"];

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

/** Asks once there is something to hear about: after a match or a room request, never on arrival. At most every two weeks. */
export function PushOffer() {
  const pathname = usePathname(), push = usePush(), { busy, turnOn } = useTurnOn();
  const [openOn, setOpenOn] = useState<string | null>(null);
  useEffect(() => {
    if (push !== "off") return;
    let touched = 0;
    const touch = () => { touched = Date.now(); };
    addEventListener("pointerdown", touch, true);
    // It must not land under a finger, over another sheet, or while someone types.
    const timer = setInterval(() => {
      if (Date.now() - touched < 1500 || document.hidden || !PLACES.includes(location.pathname) || document.querySelector("dialog[open]") || document.activeElement?.matches("input, textarea, select")) return;
      if (takeOffer()) setOpenOn(location.pathname);
    }, 700);
    return () => { clearInterval(timer); removeEventListener("pointerdown", touch, true); };
  }, [push]);
  const close = () => setOpenOn(null);
  return (
    <BottomSheet
      open={openOn !== null && openOn === pathname} onClose={close} title="Want to know when they reply?" glass
      footer={<><Button full size="lg" loading={busy} icon={<BellRing size={20} className="animate-swing" aria-hidden="true" />} onClick={async () => { await turnOn(); close(); }}>Turn on notifications</Button><Button variant="ghost" full className="mt-2" disabled={busy} onClick={close}>Not now</Button></>}
    >
      <p>We&apos;ll tell you about matches, messages and room requests, even when the app is closed. You can turn this off in Settings.</p>
    </BottomSheet>
  );
}
