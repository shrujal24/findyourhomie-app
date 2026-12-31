"use client";

import { Flag, Plus, Send, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { RoomBeside } from "@/components/cards/beside";
import { RoomDetails, RoomSwipeCard } from "@/components/cards/room-cards";
import { SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck, type SwipeDirection } from "@/components/cards/use-deck";
import { ReportThing } from "@/components/chat/report-form";
import { QuickCard } from "@/components/quick/quick-card";
import { useQuickQuestion } from "@/components/quick/use-quick-question";
import { RequestSheet, useTakeBack } from "@/components/rooms/ask";
import { useAppState } from "@/components/shell/app-state";
import { FilterRow } from "@/components/shell/filter-sheet";
import { Neighbourhood } from "@/components/shell/neighbourhood";
import { DeckSearch, NoneFound } from "@/components/shell/deck-search";
import { TopBar } from "@/components/shell/top-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { ShareButton } from "@/components/ui/share-button";
import { useToast } from "@/components/ui/toast";
import { WhenIdle } from "@/components/ui/when-idle";
import { filterRooms, NO_FILTERS } from "@/lib/filters";
import { searchRooms } from "@/lib/search";
import type { LifestyleId } from "@/lib/lifestyle";
import { forgetRoomPasses, passRoom, unpassRoom, viewedRoom } from "@/lib/room-actions";
import type { QuickId } from "@/lib/quick-questions";
import type { Room } from "@/lib/types";
import { useLast } from "@/lib/use-last";

/** Rooms already counted as seen since the app opened. */
const viewed = new Set<string>();

/** `mine` is there for someone signed in. Visitors only ever get labelled samples. */
export function RoomsScreen({ rooms: given, mine, ask }: { rooms: Room[]; mine?: LifestyleId[]; ask?: QuickId[] }) {
  const { filters, setFilters, isSaved, toggleSaved } = useAppState();
  const toast = useToast(), router = useRouter(), withdraw = useTakeBack();
  const [open, setOpen] = useState<Room | null>(null);
  const [asking, setAsking] = useState<Room | null>(null);
  const [report, setReport] = useState<Room | null>(null);
  const shown = useLast(open), concern = useLast(report);
  // Rooms I brought back with Undo, in case a newer list has already left them out.
  const [kept, setKept] = useState<Room[]>([]);
  const all = [...kept.filter((k) => !given.some((r) => r.id === k.id)), ...given];
  const [search, setSearch] = useState("");
  const rooms = searchRooms(filterRooms(all, filters), search);
  const deck = useDeck(rooms);
  const fly = useRef<((direction: SwipeDirection) => void) | null>(null);
  const [restarting, restart] = useTransition();
  const quick = useQuickQuestion(ask);

  const keep = (r: Room) => setKept((k) => (k.some((x) => x.id === r.id) ? k : [r, ...k]));
  const bringBack = (r: Room) => { keep(r); deck.restore(r.id); };

  function look(r: Room) {
    setOpen(r);
    if (r.sample || viewed.has(r.id)) return;
    viewed.add(r.id);
    void viewedRoom(r.id).catch(() => viewed.delete(r.id));
  }
  async function swiped(r: Room, direction: SwipeDirection) {
    // Asking about a real room opens its own sheet, so nothing else gets in the way.
    if (r.sample || direction === "left") quick.swiped(direction);
    if (r.sample) { if (direction === "right") toast({ text: "This is a sample, so no request was sent.", action: { label: "Undo", onClick: () => { deck.restore(r.id); quick.undone(); } } }); return; }
    if (direction === "right") return setAsking(r);
    if (await passRoom(r.id).catch(() => false)) return;
    bringBack(r);
    toast({ tone: "error", text: navigator.onLine ? "That didn't save, so the room is back in your deck." : "You're offline, so the room is back in your deck." });
  }
  function undoLast() {
    const last = deck.undo(), r = last && all.find((x) => x.id === last.id);
    quick.undone();
    if (!r || r.sample) return;
    keep(r);
    if (last.direction === "left") void unpassRoom(r.id).catch(() => {});
    else void withdraw(r.id).then((ok) => { if (!ok) deck.settle(r.id); });
  }
  /** From an open room. The card flies off if it is the one on top. */
  function choose(r: Room, direction: SwipeDirection) {
    setOpen(null);
    if (deck.current?.id === r.id && fly.current) return fly.current(direction);
    deck.decide(r.id, direction);
    void swiped(r, direction);
  }
  /** Brings back every room I passed on. Rooms I asked about stay out. */
  function startAgain() {
    if (!mine) return deck.reset();
    restart(async () => {
      if (!(await forgetRoomPasses().catch(() => false))) return toast({ tone: "error", text: "That didn't work. Check your connection and try again." });
      deck.reset((id, direction) => direction === "right" && !all.find((r) => r.id === id)?.sample);
      router.refresh();
    });
  }

  const saveProps = (r: Room) => ({ saved: isSaved(r), onSave: () => toggleSaved(r), mine: r.sample && !mine ? undefined : mine });
  const post = <Link href="/post-room" className={buttonClass({ variant: "secondary" })}>Post a room</Link>;
  const nothing = all.length === 0
    ? <EmptyState art={<ClayArt name="bed" />} title="No rooms yet" body="We're just getting started. Have a room to fill? Yours could be first." action={post} />
    : rooms.length === 0
      ? <EmptyState art={<ClayArt name="backpack" />} title="No rooms fit yet" body="Try a wider area or budget, or fewer filters." action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>} />
      : <EmptyState art={<ClayArt name="moon" />} title="That's every room for now" body="Bring back rooms you passed on, or check back tomorrow." action={<Button loading={restarting} onClick={startAgain}>Start again</Button>} />;

  return (
    <div className="flex h-[calc(100dvh-var(--nav-space))] flex-col overflow-x-clip lg:h-dvh">
      <Neighbourhood />
      {/* Capped and centred, so nothing drifts apart on very wide screens. */}
      <div className="mx-auto flex min-h-0 w-full max-w-400 flex-1 flex-col">
      <TopBar title="Rooms" search={<DeckSearch kind="rooms" value={search} onSearch={setSearch} />}>
        <Link href="/post-room" aria-label="Post a room" className="relative grid size-10 shrink-0 place-items-center gold-edge rounded-full bg-primary after:absolute after:-inset-1 text-on-primary transition duration-fast hover:bg-primary-press active:scale-90 lg:hidden"><Plus size={22} strokeWidth={2.6} aria-hidden="true" /></Link>
      </TopBar>
      <FilterRow about="home" count={(f, unknown) => searchRooms(filterRooms(all.filter((r) => !deck.has(r.id)), f, unknown), search).length} noun="rooms" hidden="In some homes, someone hasn't answered yet" />

        <div className="flex min-h-0 flex-1 justify-center gap-6 px-(--gutter) pt-1 lg:pb-6">
          <div className="min-h-0 w-full max-w-105 lg:max-h-190 lg:min-w-0 lg:max-w-none lg:flex-1 xl:flex-[1.6]">
            <SwipeDeck
              wide
              label="Rooms for you"
              deck={deck}
              yes={{ label: "Request", icon: <Send size={20} aria-hidden="true" /> }}
              renderCard={(r) => <RoomSwipeCard beside room={r} onOpen={() => look(r)} {...saveProps(r)} />}
              onSwiped={(r, direction) => void swiped(r, direction)}
              onUndo={undoLast}
              controlRef={fly}
              empty={search && all.length > 0 ? <NoneFound text={search} onClear={() => setSearch("")} /> : nothing}
              over={quick.showing && deck.current && <QuickCard key={quick.showing} id={quick.showing} from="rooms" onClose={quick.close} />}
            />
          </div>
          {deck.current && <RoomBeside key={deck.current.id} room={deck.current} mine={mine} />}
        </div>
      </div>

      <WhenIdle now={open !== null || asking !== null || report !== null}>
      <BottomSheet
        glass open={open !== null} onClose={() => setOpen(null)} title={shown?.title ?? "Room"}
        footer={shown && (
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" icon={<X size={20} strokeWidth={2.6} aria-hidden="true" />} onClick={() => choose(shown, "left")}>Pass</Button>
            <Button variant="yes" className="flex-1" icon={<Send size={19} aria-hidden="true" />} onClick={() => choose(shown, "right")}>Request</Button>
          </div>
        )}
      >
        {shown && <RoomDetails room={shown} mine={mine} />}
        {shown && !shown.sample && (
          <div className="mt-4 flex justify-center gap-2">
            <ShareButton path={`/r/${shown.id}`} title={shown.title} className={buttonClass({ variant: "ghost" })}>Share</ShareButton>
            <Button variant="ghost" icon={<Flag size={18} aria-hidden="true" />} onClick={() => { setReport(shown); setOpen(null); }}>Report</Button>
          </div>
        )}
      </BottomSheet>
      <RequestSheet
        room={asking} askWhen={ask?.includes("when")}
        onDone={({ sent, gone }) => { if (asking) { if (gone) deck.settle(asking.id); else if (!sent) bringBack(asking); } setAsking(null); }}
        onBack={asking ? () => bringBack(asking) : undefined}
      />
      <ReportThing what="room" id={concern?.id ?? ""} open={report !== null} onClose={() => setReport(null)} />
      </WhenIdle>
    </div>
  );
}
