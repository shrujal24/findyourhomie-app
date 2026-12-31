"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useChats } from "@/components/chat/store";

/** A round button on a photo: dark glass, so its white icon shows on any picture. */
export const ON_PHOTO = "relative grid size-11 shrink-0 place-items-center rounded-full border border-surface/40 bg-ink/60 text-surface backdrop-blur-md transition duration-fast active:scale-90";

/** The way to all notifications, in the corner of every tab. It counts the ones not seen yet. */
export function NoticeBell({ onPhoto = false }: { onPhoto?: boolean }) {
  const { notices } = useChats();
  return (
    <Link href="/me/notifications" aria-label={notices ? `Notifications, ${notices} new` : "Notifications"} className={onPhoto ? ON_PHOTO : "relative grid size-10 shrink-0 after:absolute after:-inset-0.5 place-items-center rounded-full border border-line bg-surface text-ink transition duration-fast hover:bg-surface-soft active:scale-90"}>
      <Bell key={notices} size={20} className={notices > 0 ? "origin-top animate-swing" : undefined} aria-hidden="true" />
      {notices > 0 && <span key={`n${notices}`} aria-hidden="true" className="absolute -top-1 -right-1 grid animate-beat h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-caption font-bold text-on-accent">{notices > 9 ? "9+" : notices}</span>}
    </Link>
  );
}
