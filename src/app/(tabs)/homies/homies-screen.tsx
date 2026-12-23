"use client";

import { Hand, Layers, List } from "lucide-react";
import { useState } from "react";
import { HomieDetails, HomieRow, HomieSwipeCard } from "@/components/cards/homie-cards";
import { SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck } from "@/components/cards/use-deck";
import { useAppState } from "@/components/shell/app-state";
import { FilterControl } from "@/components/shell/filter-sheet";
import { Neighbourhood } from "@/components/shell/neighbourhood";
import { TopBar } from "@/components/shell/top-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { filterHomies, NO_FILTERS } from "@/lib/filters";
import { HOMIES } from "@/lib/mock-data";
import type { Homie } from "@/lib/types";

export function HomiesScreen() {
  const { filters, setFilters } = useAppState();
  const toast = useToast();
  const [view, setView] = useState<"swipe" | "list">("swipe");
  const [open, setOpen] = useState<Homie | null>(null);
  const homies = filterHomies(HOMIES, filters);
  const deck = useDeck(homies);

  const clear = <Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>;

  return (
    <div className={view === "swipe" ? "flex h-[calc(100dvh-var(--nav-h)-env(safe-area-inset-bottom))] flex-col overflow-x-clip lg:h-dvh" : ""}>
      <Neighbourhood />
      <TopBar title="Homies">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "swipe", label: "Swipe", icon: <Layers size={17} className="max-sm:hidden" aria-hidden="true" /> },
            { value: "list", label: "List", icon: <List size={17} className="max-sm:hidden" aria-hidden="true" /> },
          ]}
        />
        <FilterControl about="homie" count={(f, unknown) => filterHomies(HOMIES, f, unknown).length} noun={["homie", "homies"]} hidden={(n) => `${n === 1 ? "1 person hasn't" : `${n} people haven't`} answered this yet`} />
      </TopBar>

      {view === "swipe" ? (
        <div className="flex min-h-0 flex-1 justify-center gap-8 px-(--gutter) pt-1 lg:pb-6">
          <div className="min-h-0 w-full max-w-105 lg:max-h-190">
            <SwipeDeck
              label="Homies near you"
              deck={deck}
              yes={{ label: "Homie", icon: <Hand size={22} aria-hidden="true" /> }}
              renderCard={(h) => <HomieSwipeCard homie={h} onOpen={() => setOpen(h)} />}
              onSwiped={(h, direction) => {
                if (direction === "right") toast({ text: `You picked ${h.name}. This is a preview, so nothing was sent.`, action: { label: "Undo", onClick: deck.undo } });
              }}
              empty={
                homies.length === 0
                  ? <EmptyState title="No homies fit yet" body="Try a wider area or budget, or fewer filters." action={clear} />
                  : <EmptyState title="You've seen everyone nearby" body="Widen your area or budget, or check back tomorrow." action={<Button onClick={deck.reset}>Start again</Button>} />
              }
            />
          </div>
          {deck.current && (
            <aside key={deck.current.id} aria-label={`About ${deck.current.name}`} className="hidden w-85 shrink-0 animate-rise self-start overflow-y-auto rounded-card bg-surface p-6 shadow-card lg:block lg:max-h-full">
              <HomieDetails homie={deck.current} />
            </aside>
          )}
        </div>
      ) : homies.length === 0 ? (
        <div className="clear-space"><EmptyState title="No homies fit yet" body="Try a wider area or budget, or fewer filters." action={clear} /></div>
      ) : (
        <ul className="grid gap-4 px-(--gutter) pt-2 pb-6 md:grid-cols-2 xl:grid-cols-3">
          {homies.map((h) => <li key={h.id} className="min-w-0 animate-rise"><HomieRow homie={h} onOpen={() => setOpen(h)} /></li>)}
        </ul>
      )}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)} title={open ? `${open.name}, ${open.age}` : "Homie"}>
        {open && <HomieDetails homie={open} />}
      </BottomSheet>
    </div>
  );
}
