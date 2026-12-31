"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { keepPush } from "@/components/pwa/push";
import { clearChats, isVisitor, syncChats, useChats } from "./store";

const IDLE_MS = 15_000;
const LIST_MS = 6_000;
const SLOWEST_MS = 60_000;

/**
 * Keeps matches and unread counts up to date while the app is on screen. The browser can't talk to Supabase itself
 * (page scripts never see the session), so it asks our server instead of keeping a live connection open.
 */
export function ChatSync() {
  const onList = usePathname() === "/chats", router = useRouter(), { suspended, me } = useChats();
  useEffect(() => { if (me) void keepPush(me); }, [me]);
  // The database already closes everything to them. This says why.
  useEffect(() => { if (suspended) router.replace("/suspended"); }, [suspended, router]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined, stopped = false, misses = 0;
    async function ask() {
      clearTimeout(timer);
      if (document.hidden) return;
      misses = (await syncChats()) ? 0 : misses + 1;
      if (stopped || document.hidden || isVisitor()) return;
      clearTimeout(timer);
      timer = setTimeout(ask, Math.min(SLOWEST_MS, (onList ? LIST_MS : IDLE_MS) * 2 ** misses));
    }
    void ask();
    document.addEventListener("visibilitychange", ask);
    addEventListener("online", ask);
    return () => { stopped = true; clearTimeout(timer); document.removeEventListener("visibilitychange", ask); removeEventListener("online", ask); };
  }, [onList]);
  // On leaving the tabs, such as after logging out.
  useEffect(() => clearChats, []);
  return null;
}
