"use client";

import { Bookmark, Flag, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Price, RoomFactGrid, RoomMore } from "@/components/cards/room-cards";
import { ReportThing } from "@/components/chat/report-form";
import { useChats } from "@/components/chat/store";
import { RequestSheet, useTakeBack } from "@/components/rooms/ask";
import { useAppState } from "@/components/shell/app-state";
import { Button, buttonClass, IconButton } from "@/components/ui/button";
import { Gallery } from "@/components/ui/gallery";
import { ShareButton } from "@/components/ui/share-button";
import { cn } from "@/lib/cn";
import { viewedRoom } from "@/lib/room-actions";
import type { RoomPage } from "@/lib/room-feed";

/** One room on its own page, such as from a shared link. */
export function RoomPageView({ page: { room, own, status, asked: said, visitor, traits, askWhen } }: { page: RoomPage }) {
  const { isSaved, toggleSaved, setChatTab } = useAppState(), { sent } = useChats(), takeBack = useTakeBack();
  const [asking, setAsking] = useState(false);
  const [report, setReport] = useState(false);
  const [busy, setBusy] = useState(false);
  const [asked, setAsked] = useState(said);
  const [known, setKnown] = useState(said);
  if (said !== known) { setKnown(said); setAsked(said); }
  const saved = isSaved(room), chat = sent.find((s) => s.room.id === room.id && s.status === "accepted")?.chat;
  useEffect(() => { if (!own && !visitor) void viewedRoom(room.id).catch(() => {}); }, [room.id, own, visitor]);

  const full = buttonClass({ size: "lg", full: true });
  const main = own ? <Link href="/me/listings" className={full}>{status === "active" ? "This is yours. Manage it" : "Only you can see this. Manage it"}</Link>
    : visitor ? <Link href="/sign-up" className={full}>Sign up to ask about it</Link>
    : asked === "accepted" ? <Link href={chat ? `/chats/${chat}` : "/chats"} onClick={() => setChatTab("room")} className={full}>They said yes. Open chat</Link>
    : asked === "closed" ? <p className="py-3 text-center font-semibold">You asked, and it wasn&apos;t a fit this time.</p>
    : asked === "pending" ? <div className="flex items-center justify-between gap-3"><p className="text-small">Request sent. They have 48 hours to answer.</p><Button variant="secondary" className="shrink-0" loading={busy} onClick={async () => { setBusy(true); if (await takeBack(room.id)) setAsked(null); setBusy(false); }}>Take it back</Button></div>
    : <Button size="lg" full icon={<Send size={20} aria-hidden="true" />} onClick={() => setAsking(true)}>Ask about this room</Button>;

  return (
    <article className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-x-8">
      {/* Photo first. On a computer the price and the button stay beside it while the rest scrolls. */}
      <Gallery photos={room.photos ?? []} name={room.title} className="min-w-0" />
      <div className="min-w-0 space-y-6 xl:sticky xl:top-6 xl:row-span-2 xl:self-start xl:rounded-card xl:bg-surface xl:p-6 xl:shadow-card">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 text-heading leading-tight font-semibold break-words">{room.title}</h2>
        <div className="flex shrink-0 gap-2">
          {!own && !visitor && <IconButton label={`Save ${room.title}`} aria-pressed={saved} tone="soft" onClick={() => toggleSaved(room)}><Bookmark size={20} className={cn(saved && "fill-accent text-accent")} aria-hidden="true" /></IconButton>}
          <ShareButton path={`/r/${room.id}`} title={room.title} />
        </div>
      </div>
      <Price room={room} />
      <RoomFactGrid room={room} />
      <div className="hidden xl:block">{main}</div>
      </div>
      <div className="min-w-0"><RoomMore room={room} mine={traits} />
      {!own && !visitor && <div className="mt-4 text-center"><Button variant="ghost" icon={<Flag size={18} aria-hidden="true" />} onClick={() => setReport(true)}>Report</Button></div>}</div>
      <div className="sticky bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+12px)] z-10 rounded-panel bg-surface p-3 shadow-float lg:bottom-6 xl:hidden">{main}</div>
      <RequestSheet askWhen={askWhen} room={asking ? room : null} onDone={({ sent: ok }) => { setAsking(false); if (ok) setAsked("pending"); }} onBack={() => setAsked(null)} />
      <ReportThing what="room" id={room.id} open={report} onClose={() => setReport(false)} />
    </article>
  );
}
