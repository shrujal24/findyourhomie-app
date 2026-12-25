"use client";

import { Bell, BookOpen, Bookmark, CircleHelp, Download, House, Palette, Pencil, Send, Settings, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useChats } from "@/components/chat/store";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { MenuGroup, MenuRow } from "@/components/ui/menu";

/** `profile`, `status` and `logOut` come from the server, which knows who is signed in. */
export function MeScreen({ profile, status, logOut }: { profile: ReactNode; status: ReactNode; logOut?: ReactNode }) {
  const { openInstall, setChatTab } = useAppState();
  const { incoming, sent, notices } = useChats();
  const waiting = sent.filter((r) => r.status === "pending").length;
  const icon = (Icon: LucideIcon) => <Icon size={21} aria-hidden="true" />;

  return (
    <>
      <TopBar title="Me" />
      <div className="grid max-w-5xl grid-cols-1 gap-4 px-(--gutter) pt-1 pb-8 lg:grid-cols-2 lg:items-start lg:gap-6">
        {profile}

        <MenuGroup>
          <MenuRow icon={icon(Pencil)} title="Edit profile" note="Your answers and photos" href="/onboarding" />
          {status}
          <MenuRow icon={icon(House)} title="My listings" note="Rooms you've posted" badge={incoming.length} badgeLabel="new requests" href="/me/listings" />
          <MenuRow icon={icon(Send)} title="My requests" note={waiting ? `${waiting} waiting for an answer` : "Rooms you asked about"} href="/chats" onClick={() => setChatTab("room")} />
          <MenuRow icon={icon(Bookmark)} title="Saved" note="Rooms you're thinking about" href="/me/saved" />
          <MenuRow icon={icon(BookOpen)} title="My stories" note="Shared by you, or about you" href="/me/stories" />
        </MenuGroup>

        <div className="grid gap-4 lg:gap-6">
          <MenuGroup>
            <MenuRow icon={icon(Bell)} title="Notifications" note="Matches, requests and stories" badge={notices} badgeLabel="new" href="/me/notifications" />
            <MenuRow icon={icon(Settings)} title="Settings" note="Account, privacy and preferences" href="/me/settings" />
            <MenuRow icon={icon(CircleHelp)} title="Help" note="Questions and safety tips" href="/help" />
            <MenuRow icon={icon(Download)} title="Add to home screen" onClick={openInstall} />
          </MenuGroup>
          <Link href="/styleguide" className="mx-auto inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-small font-semibold text-ink-soft">
            <Palette size={18} aria-hidden="true" />Style guide
          </Link>
          {logOut}
        </div>
      </div>
    </>
  );
}
