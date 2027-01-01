"use client";

import { Bell, BookOpen, Bookmark, CircleHelp, Download, House, Pencil, PenLine, Send, Settings, type LucideIcon } from "lucide-react";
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
      {/* On a phone the photo starts at the very top, and carries the buttons itself. */}
      <div className="max-md:hidden"><TopBar title="Me" /></div>
      <h1 className="sr-only md:hidden">Me</h1>
      <div className="max-w-5xl md:grid md:grid-cols-2 md:items-start md:gap-6 md:px-(--gutter) md:pt-1 md:pb-8">
        {profile}
        <div className="grid gap-4 max-md:px-(--gutter) max-md:pt-4 max-md:pb-8 lg:gap-6">
          <MenuGroup>
            <MenuRow icon={icon(Pencil)} title="Edit profile" note="Your answers and photos" href="/me/profile" />
            {status}
            <MenuRow icon={icon(House)} title="My listings" note="Rooms you've posted" badge={incoming.length} badgeLabel="new requests" href="/me/listings" />
            <MenuRow icon={icon(Send)} title="My requests" note={waiting ? `${waiting} waiting for an answer` : "Rooms you asked about"} href="/chats" onClick={() => setChatTab("room")} />
            <MenuRow icon={icon(Bookmark)} title="Saved" note="Rooms you're thinking about" href="/me/saved" />
            <MenuRow icon={icon(BookOpen)} title="Stories" note="How others found their homie" href="/stories" />
            <MenuRow icon={icon(PenLine)} title="My stories" note="Shared by you, or about you" href="/me/stories" />
          </MenuGroup>

          <MenuGroup>
            <MenuRow icon={icon(Bell)} title="Notifications" note="Likes, matches, requests and stories" badge={notices} badgeLabel="new" href="/me/notifications" />
            <MenuRow icon={icon(Settings)} title="Settings" note="Account, privacy and preferences" href="/me/settings" />
            <MenuRow icon={icon(CircleHelp)} title="Help" note="Questions and safety tips" href="/help" />
            {/* Nothing to add when this is the installed app. */}
            <div className="[@media(display-mode:standalone)]:hidden"><MenuRow icon={icon(Download)} title="Add to home screen" onClick={openInstall} /></div>
          </MenuGroup>
          {logOut}
        </div>
      </div>
    </>
  );
}
