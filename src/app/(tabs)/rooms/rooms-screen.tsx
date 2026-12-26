"use client";

import { ChevronDown, Flag, Layers, List, Plus, Send, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { RoomBeside } from "@/components/cards/beside";
import { RoomCard, RoomDetails, RoomSwipeCard } from "@/components/cards/room-cards";
import { SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck, type SwipeDirection } from "@/components/cards/use-deck";
import { ReportThing } from "@/components/chat/report-form";
import { RequestSheet, useTakeBack } from "@/components/rooms/ask";
import { useAppState } from "@/components/shell/app-state";
import { FilterControl } from "@/components/shell/filter-sheet";
import { Neighbourhood } from "@/components/shell/neighbourhood";
import { TopBar } from "@/components/shell/top-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { SearchBar } from "@/components/ui/fields";
import { Segmented } from "@/components/ui/segmented";
import { ShareButton } from "@/components/ui/share-button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { filterRooms, NO_FILTERS } from "@/lib/filters";
import type { LifestyleId } from "@/lib/lifestyle";
import { forgetRoomPasses, passRoom, unpassRoom, viewedRoom } from "@/lib/room-actions";
import type { Room } from "@/lib/types";
import { useLast } from "@/lib/use-last";

const SORTS = [{ id: "match", label: "Best match" }, { id: "price", label: "Lowest rent" }, { id: "new", label: "Newest" }, { id: "soon", label: "Free soonest" }] as const;
type Sort = (typeof SORTS)[number]["id"];
const ORDER: Record<Sort, (a: Room, b: Room) => number> = {
  match: (a, b) => (b.match ?? -1) - (a.match ?? -1),
  price: (a, b) => a.price - b.price,
  new: (a, b) => (b.postedAt ?? "").localeCompare(a.postedAt ?? ""),
  soon: (a, b) => (a.freeFrom ?? "99").localeCompare(b.freeFrom ?? "99"),
};
/** Rooms already counted as seen since the app opened. */
const viewed = new Set<string>();

/** `mine` is there for someone signed in. Visitors only ever get labelled samples. */
export function RoomsScreen({ rooms: given, mine }: { rooms: Room[]; mine?: LifestyleId[] }) {
  const { filters, setFilters, isSaved, toggleSaved } = useAppState();
  const toast = useToast(), router = useRouter(), withdraw = useTakeBack();
  const [view, setView] = useState<"swipe" | "list">("swipe");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("match");
  const [open, setOpen] = useState<Room | null>(null);
  const [asking, setAsking] = useState<Room | null>(null);
  const [report, setReport] = useState<Room | null>(null);
  const shown = useLast(open), concern = useLast(report);
  // Rooms I brought back with Undo, in case a newer list has already left them out.
  const [kept, setKept] = useState<Room[]>([]);
  const all = [...kept.filter((k) => !given.some((r) => r.id === k.id)), ...given];
  const rooms = filterRooms(all, filters);
  const deck = useDeck(rooms);
  const fly = useRef<((direction: SwipeDirection) => void) | null>(null);
  const [restarting, restart] = useTransition();
  const term = search.trim().toLowerCase();
  const found = deck.left.filter((r) => `${r.title} ${r.area} ${r.type} ${r.features.join(" ")}`.toLowerCase().includes(term)).sort((a, b) => Number(a.sample ?? false) - Number(b.sample ?? false) || ORDER[sort](a, b));

  const keep = (r: Room) => setKept((k) => (k.some((x) => x.id === r.id) ? k : [r, ...k]));
  const bringBack = (r: Room) => { keep(r); deck.restore(r.id); };

  function look(r: Room) {
    setOpen(r);
    if (r.sample || viewed.has(r.id)) return;
    viewed.add(r.id);
    void viewedRoom(r.id).catch(() => viewed.delete(r.id));
  }
  async function swiped(r: Room, direction: SwipeDirection) {
    if (r.sample) { if (direction === "right") toast({ text: "This is a sample, so no request was sent.", action: { label: "Undo", onClick: () => deck.restore(r.id) } }); return; }
    if (direction === "right") return setAsking(r);
    if (await passRoom(r.id).catch(() => false)) return;
    bringBack(r);
    toast({ tone: "error", text: navigator.onLine ? "That didn't save, so the room is back in your deck." : "You're offline, so the room is back in your deck." });
  }
  function undoLast() {
    const last = deck.undo(), r = last && all.find((x) => x.id === last.id);
    if (!r || r.sample) return;
    keep(r);
    if (last.direction === "left") void unpassRoom(r.id).catch(() => {});
    else void withdraw(r.id).then((ok) => { if (!ok) deck.settle(r.id); });
  }
  /** From an open room. The card flies off if it is the one on top. */
  function choose(r: Room, direction: SwipeDirection) {
    setOpen(null);
    if (view === "swipe" && deck.current?.id === r.id && fly.current) return fly.current(direction);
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
      ? <EmptyState art={<ClayArt name="backpack" />} title="No rooms fit yet" body="Try a wider area or budget, or fewer filters." action={<Button onClick={() => { setFilters(NO_FILTERS); setSearch(""); }}>Clear search and filters</Button>} />
      : <EmptyState art={<ClayArt name="moon" />} title="That's every room for now" body="Bring back rooms you passed on, or check back tomorrow." action={<Button loading={restarting} onClick={startAgain}>Start again</Button>} />;

  return (
    <div className={view === "swipe" ? "flex h-[calc(100dvh-var(--nav-h)-env(safe-area-inset-bottom))] flex-col overflow-x-clip lg:h-dvh" : ""}>
      <Neighbourhood />
      {/* Capped and centred, so nothing drifts apart on very wide screens. */}
      <div className={cn("mx-auto w-full max-w-400", view === "swipe" && "flex min-h-0 flex-1 flex-col")}>
      <TopBar title="Rooms">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "swipe", label: "Swipe", icon: <Layers size={17} className="max-sm:hidden" aria-hidden="true" /> },
            { value: "list", label: "List", icon: <List size={17} className="max-sm:hidden" aria-hidden="true" /> },
          ]}
        />
        <FilterControl about="home" count={(f, unknown) => filterRooms(all.filter((r) => !deck.has(r.id)), f, unknown).length} noun={["room", "rooms"]} hidden={(n) => `In ${n === 1 ? "1 home" : `${n} homes`}, someone hasn't answered yet`} />
      </TopBar>

      {view === "swipe" ? (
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
              empty={nothing}
            />
          </div>
          {deck.current && <RoomBeside key={deck.current.id} room={deck.current} mine={mine} />}
        </div>
      ) : (
        <div className="px-(--gutter) pt-1 pb-8">
          <div className="mb-4 flex max-w-xl items-center gap-2">
            <SearchBar label="Search rooms" placeholder="Area, type or keyword" value={search} onChange={setSearch} className="min-w-0 flex-1" />
            <Link href="/post-room" aria-label="Post a room" className="grid size-12 shrink-0 place-items-center rounded-control bg-accent-fill text-on-accent shadow-sticker transition duration-fast hover:bg-accent-press active:scale-90 lg:hidden"><Plus size={25} strokeWidth={2.6} aria-hidden="true" /></Link>
          </div>
          {rooms.length > 1 && (
            <label className="mb-4 flex w-fit items-center gap-2 text-small text-ink-soft">
              Sort by
              <span className="relative"><select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 cursor-pointer appearance-none rounded-full border-2 border-line bg-surface py-1 pr-12 pl-4 text-body font-semibold text-ink">{SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select><ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" aria-hidden="true" /></span>
            </label>
          )}
          {found.length === 0 ? (
            <div className="clear-space">{deck.left.length ? <EmptyState art={<ClayArt name="backpack" />} title="No rooms fit yet" body="Try another area or fewer filters." action={<Button onClick={() => { setFilters(NO_FILTERS); setSearch(""); }}>Clear search and filters</Button>} /> : nothing}</div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {found.map((r) => <li key={r.id} className="min-w-0 animate-rise"><RoomCard room={r} onOpen={() => look(r)} {...saveProps(r)} /></li>)}
            </ul>
          )}
        </div>
      )}
      </div>

      <BottomSheet
        open={open !== null} onClose={() => setOpen(null)} title={shown?.title ?? "Room"}
        footer={shown && (
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" icon={<X size={20} strokeWidth={2.6} aria-hidden="true" />} onClick={() => choose(shown, "left")}>Pass</Button>
            <Button className="flex-1" icon={<Send size={19} aria-hidden="true" />} onClick={() => choose(shown, "right")}>Request</Button>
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
        room={asking}
        onDone={({ sent, gone }) => { if (asking) { if (gone) deck.settle(asking.id); else if (!sent) bringBack(asking); } setAsking(null); }}
        onBack={asking ? () => bringBack(asking) : undefined}
      />
      <ReportThing what="room" id={concern?.id ?? ""} open={report !== null} onClose={() => setReport(null)} />
    </div>
  );
}
