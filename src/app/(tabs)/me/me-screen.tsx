"use client";

import { Bell, Bookmark, ChevronRight, CircleHelp, Download, House, Palette, Pencil, Send, Settings, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { RoomArt } from "@/components/brand/room-art";
import { SentRequests } from "@/components/cards/request-cards";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { EmptyState } from "@/components/ui/feedback";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { Photo } from "@/components/ui/photo";
import { useToast } from "@/components/ui/toast";
import { money } from "@/lib/filters";
import { INCOMING_REQUESTS, MY_LISTING, ROOMS, SENT_REQUESTS } from "@/lib/mock-data";

type Sheet = "listings" | "requests" | "saved";
const TITLES: Record<Sheet, string> = { listings: "My listings", requests: "My requests", saved: "Saved rooms" };

/** `profile`, `status` and `logOut` come from the server, which knows who is signed in. */
export function MeScreen({ profile, status, logOut }: { profile: ReactNode; status: ReactNode; logOut?: ReactNode }) {
  const router = useRouter();
  const { savedRooms, openInstall } = useAppState();
  const toast = useToast();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const pending = SENT_REQUESTS.filter((r) => r.status === "pending").length;
  const soon = (name: string) => () => toast({ text: `${name} is coming in a later build.` });
  const icon = (Icon: LucideIcon) => <Icon size={21} aria-hidden="true" />;

  return (
    <>
      <TopBar title="Me" />
      <div className="grid max-w-5xl grid-cols-1 gap-4 px-(--gutter) pt-1 pb-8 lg:grid-cols-2 lg:items-start lg:gap-6">
        {profile}

        <MenuGroup>
          <MenuRow icon={icon(Pencil)} title="Edit profile" note="Your answers and photo" onClick={() => router.push("/onboarding")} />
          {status}
          <MenuRow icon={icon(House)} title="My listings" note="1 active room" badge={INCOMING_REQUESTS.length} badgeLabel="new requests" onClick={() => setSheet("listings")} />
          <MenuRow icon={icon(Send)} title="My requests" note={`${pending} waiting for an answer`} onClick={() => setSheet("requests")} />
          <MenuRow icon={icon(Bookmark)} title="Saved" note={savedRooms.length === 1 ? "1 room" : `${savedRooms.length} rooms`} onClick={() => setSheet("saved")} />
        </MenuGroup>

        <div className="grid gap-4 lg:gap-6">
          <MenuGroup>
            <MenuRow icon={icon(Bell)} title="Notifications" note="Matches, messages and requests" onClick={soon("Notifications")} />
            <MenuRow icon={icon(Settings)} title="Settings" note="Account, privacy and preferences" onClick={soon("Settings")} />
            <MenuRow icon={icon(CircleHelp)} title="Help" note="Questions and safety tips" onClick={soon("Help")} />
            <MenuRow icon={icon(Download)} title="Add to home screen" onClick={openInstall} />
          </MenuGroup>
          <Link href="/styleguide" className="mx-auto inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-small font-semibold text-ink-soft">
            <Palette size={18} aria-hidden="true" />Style guide
          </Link>
          {logOut}
        </div>
      </div>

      <BottomSheet open={sheet !== null} onClose={() => setSheet(null)} title={sheet ? TITLES[sheet] : "Me"}>
        {sheet === "listings" && <MyListing onOpen={() => setSheet(null)} />}
        {sheet === "requests" && <SentRequests />}
        {sheet === "saved" && <SavedRooms ids={savedRooms} />}
      </BottomSheet>
    </>
  );
}

function MyListing({ onOpen }: { onOpen: () => void }) {
  const { setChatTab } = useAppState();
  return (
    <article>
      <Photo photo={MY_LISTING.photo} alt={`Photo of ${MY_LISTING.title}`} sizes="440px" className="aspect-[16/9] rounded-panel" fallback={<RoomArt look={ROOMS[0].look} className="size-full" />} />
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0"><h3 className="text-lead font-semibold">{MY_LISTING.title}</h3><p className="text-ink-soft">{money(MY_LISTING.price)} / month, {MY_LISTING.views} views</p></div>
        <span className="rounded-full bg-mint px-3 py-1 text-small font-semibold">Active</span>
      </div>
      <Link href="/chats" onClick={() => { setChatTab("room"); onOpen(); }} className="mt-4 flex min-h-13 items-center justify-between rounded-control bg-surface-soft px-4 font-semibold">
        {INCOMING_REQUESTS.length} requests to answer<ChevronRight size={20} aria-hidden="true" />
      </Link>
    </article>
  );
}

function SavedRooms({ ids }: { ids: string[] }) {
  const { toggleSaved } = useAppState();
  const rooms = ROOMS.filter((r) => ids.includes(r.id));
  if (rooms.length === 0) return <EmptyState icon={Bookmark} title="Nothing saved yet" body="Tap the bookmark on a room to keep it here." />;
  return (
    <ul className="space-y-3">
      {rooms.map((r) => (
        <li key={r.id} className="flex items-center gap-4">
          <Photo alwaysFill photo={r.photo} alt="" sizes="72px" className="size-18 shrink-0 rounded-control" fallback={<RoomArt look={r.look} className="size-full" />} />
          <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{r.title}</span><span className="block truncate text-small text-ink-soft">{money(r.price)}, {r.area}</span></span>
          <button type="button" onClick={() => toggleSaved(r.id)} aria-label={`Remove ${r.title} from saved`} className="grid size-11 shrink-0 place-items-center rounded-full"><Bookmark size={21} className="fill-accent text-accent" aria-hidden="true" /></button>
        </li>
      ))}
    </ul>
  );
}
