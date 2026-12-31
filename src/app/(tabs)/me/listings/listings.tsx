"use client";

import { ChevronRight, CircleCheck, Eye, EllipsisVertical, Pause, Pencil, Play, Share2, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { NoRoomPhoto } from "@/components/cards/room-cards";
import { syncChats, useChats } from "@/components/chat/store";
import { Confetti } from "@/components/onboarding/confetti";
import { useAppState } from "@/components/shell/app-state";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass, IconButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { Photo } from "@/components/ui/photo";
import { useShare } from "@/components/ui/share-button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { money } from "@/lib/filters";
import { deleteRoom, setRoomStatus } from "@/lib/room-actions";
import type { Listing, RoomStatus } from "@/lib/rooms";
import { useLast } from "@/lib/use-last";
import keys from "../../../../../designs/05-forest/assets/clay/key.png";

const STATUS: Record<RoomStatus, { label: string; look: string }> = { active: { label: "Active", look: "bg-sage" }, paused: { label: "Paused", look: "bg-surface-warm" }, filled: { label: "Filled", look: "bg-surface-soft" } };
type Change = { status?: RoomStatus; gone?: boolean };

export function Listings({ listings }: { listings: Listing[] }) {
  const router = useRouter(), toast = useToast(), share = useShare(), { setChatTab } = useAppState(), { incoming } = useChats();
  // What I just did, until the server's own list says the same.
  const [changes, setChanges] = useState<Record<string, Change>>({});
  const [more, setMore] = useState<string | null>(null);
  const [asking, setAsking] = useState<"filled" | "delete" | null>(null);
  const [party, setParty] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const change = (id: string, to: Change) => setChanges((c) => ({ ...c, [id]: to }));
  const all = listings.map((l) => ({ ...l, status: changes[l.room.id]?.status ?? l.status })), mine = all.filter((l) => !changes[l.room.id]?.gone);
  // Only the id is kept for the closing sheet: these listings are new objects on every draw.
  const kept = useLast(more), picked = mine.find((l) => l.room.id === more), shown = all.find((l) => l.room.id === kept) ?? null;
  const close = () => { setMore(null); setAsking(null); };

  async function set(l: Listing, status: RoomStatus) {
    if (status === "filled") setBusy(true); else { change(l.room.id, { status }); close(); }
    const ok = await setRoomStatus(l.room.id, status).catch(() => false);
    setBusy(false);
    if (!ok) { change(l.room.id, { status: l.status }); return toast({ tone: "error", text: "That didn't save. Check your connection and try again." }); }
    change(l.room.id, { status });
    close();
    void syncChats();
    router.refresh();
    if (status === "filled") setParty(l.room.title);
    else toast({ tone: "success", text: status === "paused" ? "Paused. Nobody new will see it." : "Your room is open again." });
  }
  async function remove(l: Listing) {
    setBusy(true);
    const ok = await deleteRoom(l.room.id).catch(() => false);
    setBusy(false);
    if (!ok) return toast({ tone: "error", text: "We couldn't delete it. Check your connection and try again." });
    change(l.room.id, { gone: true });
    close();
    void syncChats();
    toast({ text: "Listing deleted." });
  }

  const post = <Link href="/post-room" className={buttonClass()}>Post a room</Link>;
  if (mine.length === 0 && !party) return <EmptyState art={<ClayArt name="bed" />} title="No rooms posted yet" body="Have a room to fill? It takes about three minutes." action={post} />;
  return (
    <>
      <ul className="stagger grid gap-4 xl:grid-cols-2 xl:items-start">
        {mine.map((l) => {
          const { room, status, views, hidden } = l, waiting = incoming.filter((r) => r.roomId === room.id).length;
          return (
            <li key={room.id} className="min-w-0 rounded-card bg-surface p-3 shadow-card">
              <div className="flex gap-4">
                <Photo alwaysFill photo={room.photo} alt="" sizes="96px" className="size-24 shrink-0 rounded-panel" fallback={<NoRoomPhoto room={room} />} />
                <div className="min-w-0 flex-1 self-center">
                  <h2 className="line-clamp-2 text-lead leading-tight font-semibold break-words">{room.title}</h2>
                  <p className="mt-1 text-small text-ink-soft">{money(room.price)} / month<br />{room.area}</p>
                  <p className="mt-2 flex items-center gap-3 text-small"><span className={cn("rounded-full px-3 py-1 font-semibold", hidden ? "bg-surface-warm" : STATUS[status].look)}>{hidden ? "Taken down" : STATUS[status].label}</span><span className="text-ink-soft">{views === 1 ? "1 view" : `${views} views`}</span></p>
                </div>
                <IconButton label={`Manage ${room.title}`} tone="soft" onClick={() => setMore(room.id)}><EllipsisVertical size={21} aria-hidden="true" /></IconButton>
              </div>
              {hidden && <p className="mt-3 rounded-control bg-surface-warm px-4 py-3 text-small">We took this listing down because it didn&apos;t follow our <Link href="/guidelines" className="font-semibold text-primary underline">community guidelines</Link>. Think that&apos;s a mistake? <Link href="/help" className="font-semibold text-primary underline">Tell us</Link>.</p>}
              {waiting > 0 && <Link href="/chats" onClick={() => setChatTab("room")} className="mt-3 flex min-h-12 items-center justify-between rounded-control bg-surface-soft px-4 font-semibold transition active:scale-[0.99]">{waiting === 1 ? "1 request to answer" : `${waiting} requests to answer`}<ChevronRight size={20} aria-hidden="true" /></Link>}
            </li>
          );
        })}
      </ul>
      <div className="mt-6 max-lg:text-center">{post}</div>

      <BottomSheet
        open={picked !== undefined} onClose={close} title={asking === "filled" ? "Mark as filled?" : asking === "delete" ? "Delete this listing?" : (shown?.room.title ?? "Listing")}
        footer={asking && shown && <div className="flex gap-3"><Button variant="secondary" className="flex-1" onClick={() => setAsking(null)}>Go back</Button><Button className="flex-1" loading={busy} onClick={() => void (asking === "filled" ? set(shown, "filled") : remove(shown))}>{asking === "filled" ? "It's filled" : "Delete"}</Button></div>}
      >
        {asking === "filled" && <p>It leaves the Rooms page, and anyone still waiting hears it&apos;s taken. Your chats stay.</p>}
        {asking === "delete" && <p>The listing, its photos and its requests go for good. Chats you already have stay.</p>}
        {!asking && shown && (
          <MenuGroup>
            <MenuRow icon={<Pencil size={21} aria-hidden="true" />} title="Edit" note="Price, photos and details" href={`/post-room?id=${shown.room.id}`} />
            <MenuRow icon={<Eye size={21} aria-hidden="true" />} title="See it as others do" href={`/r/${shown.room.id}`} />
            {shown.status === "active" && !shown.hidden && <MenuRow icon={<Share2 size={21} aria-hidden="true" />} title="Share" onClick={() => void share(`/r/${shown.room.id}`, shown.room.title)} />}
            {shown.status === "active"
              ? <MenuRow icon={<Pause size={21} aria-hidden="true" />} title="Pause" note="Hide it, and close waiting requests" onClick={() => void set(shown, "paused")} />
              : <MenuRow icon={<Play size={21} aria-hidden="true" />} title="Open it again" onClick={() => void set(shown, "active")} />}
            {shown.status !== "filled" && <MenuRow icon={<CircleCheck size={21} aria-hidden="true" />} title="Mark as filled" onClick={() => setAsking("filled")} />}
            <MenuRow danger icon={<Trash2 size={21} aria-hidden="true" />} title="Delete" onClick={() => setAsking("delete")} />
          </MenuGroup>
        )}
      </BottomSheet>
      <BottomSheet open={party !== null} onClose={() => setParty(null)} title="Room filled!" footer={<div className="flex gap-3"><Button variant="secondary" className="flex-1" onClick={() => setParty(null)}>Not now</Button><Link href="/share-story" className={cn(buttonClass(), "flex-1")}>Share your story</Link></div>}>
        <div className="flex flex-col items-center text-center">
          <div className="py-12"><div className="relative isolate my-12">{party && <><Confetti /><Image src={keys} alt="" loading="eager" sizes="112px" className="w-28 animate-land" /></>}</div></div>
          <p>Congratulations! How did you find your homie? Your story helps the next person feel sure.</p>
        </div>
      </BottomSheet>
    </>
  );
}
