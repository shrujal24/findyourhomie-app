"use client";

import { BedDouble, Layers, List, Plus, Send } from "lucide-react";
import { useState } from "react";
import { RoomCard, RoomDetails, RoomSwipeCard } from "@/components/cards/room-cards";
import { SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck } from "@/components/cards/use-deck";
import { useAppState } from "@/components/shell/app-state";
import { FilterControl } from "@/components/shell/filter-sheet";
import { Neighbourhood } from "@/components/shell/neighbourhood";
import { TopBar } from "@/components/shell/top-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { AddButton, Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { SearchBar } from "@/components/ui/fields";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { filterRooms, NO_FILTERS } from "@/lib/filters";
import { ROOMS } from "@/lib/mock-data";
import type { Room } from "@/lib/types";

export function RoomsScreen() {
  const { filters, setFilters, savedRooms, toggleSaved, openPost } = useAppState();
  const toast = useToast();
  const [view, setView] = useState<"swipe" | "list">("swipe");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Room | null>(null);
  const rooms = filterRooms(ROOMS, filters);
  const deck = useDeck(rooms);
  const term = search.trim().toLowerCase();
  const found = rooms.filter((r) => `${r.title} ${r.area} ${r.type}`.toLowerCase().includes(term));

  const saveProps = (r: Room) => ({ saved: savedRooms.includes(r.id), onSave: () => toggleSaved(r.id) });
  const reset = <Button onClick={() => { setFilters(NO_FILTERS); setSearch(""); }}>Clear search and filters</Button>;

  return (
    <div className={view === "swipe" ? "flex h-[calc(100dvh-var(--nav-h)-env(safe-area-inset-bottom))] flex-col overflow-x-clip lg:h-dvh" : ""}>
      <Neighbourhood />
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
        <FilterControl about="home" count={(f, unknown) => filterRooms(ROOMS, f, unknown).length} noun={["room", "rooms"]} hidden={(n) => `In ${n === 1 ? "1 home" : `${n} homes`}, someone hasn't answered yet`} />
      </TopBar>

      {view === "swipe" ? (
        <div className="flex min-h-0 flex-1 justify-center gap-8 px-(--gutter) pt-1 lg:pb-6">
          <div className="min-h-0 w-full max-w-105 lg:max-h-190">
            <SwipeDeck
              label="Rooms for you"
              deck={deck}
              yes={{ label: "Request", icon: <Send size={20} aria-hidden="true" /> }}
              renderCard={(r) => <RoomSwipeCard room={r} onOpen={() => setOpen(r)} {...saveProps(r)} />}
              onSwiped={(_, direction) => {
                if (direction === "right") toast({ text: "This is a preview, so no request was sent.", action: { label: "Undo", onClick: deck.undo } });
              }}
              empty={
                rooms.length === 0
                  ? <EmptyState icon={BedDouble} title="No rooms fit yet" body="Try a wider area or budget, or fewer filters." action={reset} />
                  : <EmptyState icon={BedDouble} title="That's every room for now" body="New places show up often. Check back tomorrow." action={<Button onClick={() => deck.reset()}>Start again</Button>} />
              }
            />
          </div>
          {deck.current && (
            <aside key={deck.current.id} aria-label={`About ${deck.current.title}`} className="hidden w-85 shrink-0 animate-rise self-start overflow-y-auto rounded-card bg-surface p-6 shadow-card lg:block lg:max-h-full">
              <RoomDetails room={deck.current} />
            </aside>
          )}
        </div>
      ) : (
        <div className="px-(--gutter) pt-1 pb-8">
          <div className="mb-4 flex max-w-xl items-center gap-2">
            <SearchBar label="Search rooms" placeholder="Area, type or keyword" value={search} onChange={setSearch} className="min-w-0 flex-1" />
            <AddButton label="Post a room" onClick={openPost} className="lg:hidden"><Plus size={25} strokeWidth={2.6} aria-hidden="true" /></AddButton>
          </div>
          {found.length === 0 ? (
            <div className="clear-space"><EmptyState icon={BedDouble} title="No rooms fit yet" body="Try another area or fewer filters." action={reset} /></div>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {found.map((r) => <li key={r.id} className="min-w-0 animate-rise"><RoomCard room={r} onOpen={() => setOpen(r)} {...saveProps(r)} /></li>)}
            </ul>
          )}
        </div>
      )}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)} title={open?.title ?? "Room"}>
        {open && <RoomDetails room={open} />}
      </BottomSheet>
    </div>
  );
}
