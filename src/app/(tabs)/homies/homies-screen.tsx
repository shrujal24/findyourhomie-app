"use client";

import { Hand, Layers, List } from "lucide-react";
import Link from "next/link";
import { useState, type ComponentProps } from "react";
import { HomieDetails, HomieRow, HomieSwipeCard } from "@/components/cards/homie-cards";
import { SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck } from "@/components/cards/use-deck";
import { HappeningCard, HappeningDetails, HappeningSheet, HappeningTicker } from "@/components/happening/feed";
import { SearchSummary, SideRail } from "@/components/happening/rail";
import { useAppState } from "@/components/shell/app-state";
import { FilterControl } from "@/components/shell/filter-sheet";
import { Neighbourhood } from "@/components/shell/neighbourhood";
import { TopBar } from "@/components/shell/top-bar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { TryAgain } from "@/components/shell/try-again";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { filterHomies, NO_FILTERS } from "@/lib/filters";
import { HAPPENINGS, type Happening } from "@/lib/happening";
import type { HomieFeed } from "@/lib/homies";
import { HOMIES, ME } from "@/lib/mock-data";
import type { Homie } from "@/lib/types";

/** For visitors without an account, who never see real people. */
const SAMPLES = HOMIES.map((h) => ({ ...h, sample: true }));

/** `feed` holds real people for someone signed in. Without it, everyone here is a labelled sample. */
export function HomiesScreen({ feed: real }: { feed?: HomieFeed }) {
  const people: Homie[] = real?.homies ?? SAMPLES, mine = real?.mine;
  const { filters, setFilters } = useAppState();
  const toast = useToast();
  const [view, setView] = useState<"swipe" | "list">("swipe");
  const [open, setOpen] = useState<Homie | null>(null);
  const [feed, setFeed] = useState(false);
  const [news, setNews] = useState<Happening | null>(null);
  const homies = filterHomies(people, filters);
  const deck = useDeck(homies);

  const nobody = people.length === 0
    ? <NobodyYet feed={real!} />
    : <EmptyState title="No homies fit yet" body="Try a wider area or budget, or fewer filters." action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>} />;

  const filterProps: Omit<ComponentProps<typeof FilterControl>, "trigger"> = {
    about: "homie",
    count: (f, unknown) => filterHomies(people, f, unknown).length,
    noun: ["homie", "homies"],
    hidden: (n) => `${n === 1 ? "1 person hasn't" : `${n} people haven't`} answered this yet`,
  };

  return (
    <div className={view === "swipe" ? "flex h-[calc(100dvh-var(--nav-h)-env(safe-area-inset-bottom))] flex-col overflow-x-clip lg:h-dvh" : ""}>
      <Neighbourhood />
      {/* Capped and centred, so nothing drifts apart on very wide screens. */}
      <div className={cn("mx-auto w-full max-w-400", view === "swipe" && "flex min-h-0 flex-1 flex-col")}>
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
          <FilterControl {...filterProps} />
        </TopBar>

        <div className="flex shrink-0 px-(--gutter) pt-1 pb-3 md:justify-center xl:hidden">
          <HappeningTicker items={HAPPENINGS} sample busy={feed || news !== null || open !== null} onOpen={() => setFeed(true)} className="flex w-full max-w-105" />
        </div>

        <div className={cn("flex px-(--gutter) xl:gap-[min(24px,calc(5vw-48px))]", view === "swipe" && "min-h-0 flex-1 xl:pt-1")}>
          {view === "swipe" ? (
            <div className="flex min-h-0 min-w-0 flex-1 justify-center gap-8 lg:pb-6 xl:gap-[min(24px,calc(5vw-48px))]">
              {/* 320px wide at 1280, 420 at 1440, and never past 460. */}
              <div className="min-h-0 w-full max-w-105 lg:max-h-190 xl:w-[clamp(20rem,calc(62.5vw-30rem),28.75rem)] xl:max-w-none xl:shrink-0">
                <SwipeDeck
                  label="Homies near you"
                  deck={deck}
                  yes={{ label: "Homie", icon: <Hand size={22} aria-hidden="true" /> }}
                  renderCard={(h) => <HomieSwipeCard homie={h} mine={mine} onOpen={() => setOpen(h)} />}
                  onSwiped={(h, direction) => {
                    if (direction === "right") toast({ text: real ? `You picked ${h.name}. Matching opens soon, so nothing was sent.` : `You picked ${h.name}. This is a preview, so nothing was sent.`, action: { label: "Undo", onClick: deck.undo } });
                  }}
                  empty={
                    homies.length === 0
                      ? nobody
                      : <EmptyState title="You've seen everyone nearby" body="Widen your area or budget, or check back tomorrow." action={<Button onClick={deck.reset}>Start again</Button>} />
                  }
                />
              </div>
              {deck.current && (
                <aside key={deck.current.id} aria-label={`About ${deck.current.name}`} className="hidden w-85 shrink-0 animate-rise self-start overflow-y-auto rounded-card bg-surface p-6 shadow-card lg:block lg:max-h-full xl:w-auto xl:max-w-120 xl:min-w-0 xl:flex-1 xl:shrink xl:p-4">
                  <HomieDetails homie={deck.current} mine={mine} />
                </aside>
              )}
            </div>
          ) : homies.length === 0 ? (
            <div className="clear-space flex-1">{nobody}</div>
          ) : (
            <ul className="grid min-w-0 flex-1 content-start gap-4 pt-1 pb-6 md:grid-cols-2">
              {homies.map((h) => <li key={h.id} className="min-w-0 animate-rise"><HomieRow homie={h} onOpen={() => setOpen(h)} /></li>)}
            </ul>
          )}
          <SideRail
            feed={<HappeningCard items={HAPPENINGS} sample onOpen={setNews} />}
            promo={!ME.verified}
            search={
              <SearchSummary
                filters={filters} moveIn={real ? real.moveIn : ME.moveIn} count={homies.length}
                edit={<FilterControl {...filterProps} trigger={(start) => <button type="button" onClick={start} className="min-h-11 shrink-0 font-display text-small font-semibold text-primary underline underline-offset-2 transition active:opacity-70">Edit filters</button>} />}
              />
            }
          />
        </div>
      </div>

      <BottomSheet open={open !== null} onClose={() => setOpen(null)} title={open ? `${open.name}, ${open.age}` : "Homie"}>
        {open && <HomieDetails homie={open} mine={mine} />}
      </BottomSheet>
      <HappeningSheet open={feed} onClose={() => setFeed(false)} items={HAPPENINGS} sample onOpen={setNews} />
      <HappeningDetails item={news} onClose={() => setNews(null)} />
    </div>
  );
}

/** Nobody to show, before any filters. Offers whatever would help most. */
function NobodyYet({ feed: { hidden, dealBreakers } }: { feed: HomieFeed }) {
  const link = hidden?.fix ?? (dealBreakers ? { label: "Change my deal-breakers", href: "/onboarding/deal-breakers" } : null);
  return (
    <EmptyState
      title="No homies to show yet"
      body={`We're just getting started. When someone new fits you, they'll show up here.${hidden?.fix ? ` ${hidden.why}` : ""}`}
      action={link ? <Link href={link.href} className={buttonClass()}>{link.label}</Link> : <TryAgain>Check again</TryAgain>}
    />
  );
}
