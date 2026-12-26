"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useChats } from "@/components/chat/store";

/** The way to all notifications, in the corner of every tab. It counts the ones not seen yet. */
export function NoticeBell() {
  const { notices } = useChats();
  return (
    <Link href="/me/notifications" aria-label={notices ? `Notifications, ${notices} new` : "Notifications"} className="relative grid size-10 shrink-0 after:absolute after:-inset-0.5 place-items-center rounded-full bg-surface text-ink shadow-sticker transition duration-fast hover:bg-surface-soft active:scale-90">
      <Bell size={20} aria-hidden="true" />
      {notices > 0 && <span aria-hidden="true" className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent-fill px-1 text-caption font-bold text-on-accent">{notices > 9 ? "9+" : notices}</span>}
    </Link>
  );
}
