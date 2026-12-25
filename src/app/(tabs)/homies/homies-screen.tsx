"use client";

import { Flag, Hand, Layers, List, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ComponentProps } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { HomieDetails, HomieRow, HomieSwipeCard } from "@/components/cards/homie-cards";
import { SwipeDeck } from "@/components/cards/swipe-deck";
import { useDeck, type SwipeDirection } from "@/components/cards/use-deck";
import { MatchMoment } from "@/components/chat/match-moment";
import { SafetySheet } from "@/components/chat/safety-sheet";
import { dropHomie, sawMatch, syncChats, useChats } from "@/components/chat/store";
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
import { forgetPasses, seeMatch, swipe, undoSwipe } from "@/lib/chat-actions";
import { cn } from "@/lib/cn";
import { filterHomies, nameAge, NO_FILTERS } from "@/lib/filters";
import { HAPPENINGS, type Happening } from "@/lib/happening";
import type { HomieFeed } from "@/lib/homies";
import { ME } from "@/lib/mock-data";
import type { Homie } from "@/lib/types";
import { useLast } from "@/lib/use-last";

/** `feed` is there for someone signed in. Visitors only ever get labelled samples in `homies`. */
export function HomiesScreen({ homies: given, feed: real }: { homies: Homie[]; feed?: HomieFeed }) {
  const mine = real?.mine;
  const { filters, setFilters } = useAppState();
  const toast = useToast();
  const [view, setView] = useState<"swipe" | "list">("swipe");
  const [open, setOpen] = useState<Homie | null>(null);
  const [feed, setFeed] = useState(false);
  const [news, setNews] = useState<Happening | null>(null);
  const [safety, setSafety] = useState<Homie | null>(null);
  const [moment, setMoment] = useState<{ homie: Homie; chat: string } | null>(null);
  // What the sheets show while they slide away.
  const profile = useLast(open), concern = useLast(safety);
  // People I brought back with Undo, in case a newer deck has already left them out.
  const [kept, setKept] = useState<Homie[]>([]);
  const people = [...kept.filter((k) => !given.some((h) => h.id === k.id)), ...given];
  const homies = filterHomies(people, filters);
  const deck = useDeck(homies);
  const fly = useRef<((direction: SwipeDirection) => void) | null>(null);
  const router = useRouter();
  const [restarting, restart] = useTransition();

  /** Swipes taken back before our server had answered. */
  const takenBack = useRef(new Set<string>());
  const keep = (h: Homie) => setKept((k) => (k.some((x) => x.id === h.id) ? k : [h, ...k]));

  async function swiped(h: Homie, direction: SwipeDirection) {
    const likes = direction === "right", undo = { label: "Undo", onClick: () => { deck.restore(h.id); void takeBack(h, direction); } };
    if (h.sample || !real) { if (likes) toast({ text: `${h.name} is a sample, so nothing was sent.`, action: undo }); return; }
    takenBack.current.delete(h.id);
    const answer = await swipe(h.id, likes).catch(() => ({ result: "failed" }) as const);
    if (answer.result === "match") {
      deck.settle(h.id);
      setMoment({ homie: h, chat: `/chats/${answer.match}` });
      void syncChats();
    } else if (takenBack.current.has(h.id)) return;
    else if (answer.result === "failed") {
      keep(h);
      deck.restore(h.id);
      toast({ tone: "error", text: navigator.onLine ? `That didn't save, so ${h.name} is back in your deck.` : `You're offline, so ${h.name} is back in your deck.` });
    } else if (likes) {
      if (answer.result === "gone") toast({ text: `${h.name} isn't looking any more.` });
      else toast({ text: real.hidden ? `You picked ${h.name}, but they can't see you yet. ${real.hidden.why}` : `You picked ${h.name}. If they pick you too, it's a match.`, action: undo });
    }
  }
  /** The card is already back. This tells our server. */
  async function takeBack(h: Homie, direction: SwipeDirection) {
    if (h.sample || !real) return;
    keep(h);
    takenBack.current.add(h.id);
    const answer = await undoSwipe(h.id).catch(() => "failed" as const);
    if (answer === "late") { deck.settle(h.id); void syncChats(); }
    if (answer === "failed") { deck.decide(h.id, direction); toast({ tone: "error", text: "We couldn't undo that. Check your connection and try again." }); }
  }
  function undoLast() {
    const last = deck.undo(), h = last && people.find((p) => p.id === last.id);
    if (h) void takeBack(h, last.direction);
  }
  /** From an open profile. The card flies off if it is the one on top. */
  function choose(h: Homie, direction: SwipeDirection) {
    setOpen(null);
    if (view === "swipe" && deck.current?.id === h.id && fly.current) return fly.current(direction);
    deck.decide(h.id, direction);
    void swiped(h, direction);
  }
  /** Brings back everyone I passed on. People I picked stay picked. */
  function startAgain() {
    if (!real) return deck.reset();
    restart(async () => {
      if (!(await forgetPasses().catch(() => false))) return toast({ tone: "error", text: "That didn't work. Check your connection and try again." });
      deck.reset((id, direction) => direction === "right" && !people.find((p) => p.id === id)?.sample);
      router.refresh();
    });
  }

  // Someone I picked earlier has picked me since. Tell me, but never while a finger is down or something is open.
  const { matches } = useChats();
  const unseen = matches.find((m) => !m.seen);
  const waiting = real && !moment && !open && !news && !feed && !safety ? unseen : undefined;
  const touching = useRef(false);
  useEffect(() => {
    const down = () => { touching.current = true; }, up = () => { touching.current = false; };
    addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, []);
  useEffect(() => {
    if (!waiting) return;
    let timer = setTimeout(function show() {
      // The opening animation counts as busy, and so does any other open sheet.
      if (touching.current || document.documentElement.dataset.launch !== undefined || document.querySelector("dialog[open]")) { timer = setTimeout(show, 400); return; }
      setMoment({ homie: waiting.homie, chat: `/chats/${waiting.id}` });
      deck.settle(waiting.homie.id);
      sawMatch(waiting.id);
      void seeMatch(waiting.id).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per match: the rest is only read when it fires.
  }, [waiting?.id]);

  const nobody = people.length === 0
    ? <NobodyYet feed={real!} />
    : <EmptyState art={<ClayArt name="backpack" />} title="No homies fit yet" body="Try a wider area or budget, or fewer filters." action={<Button onClick={() => setFilters(NO_FILTERS)}>Clear filters</Button>} />;

  const seenAll = (
    <EmptyState
      art={<ClayArt name="moon" />}
      title="You've seen everyone nearby"
      body={real ? "Bring back people you passed on, widen your area, or check back tomorrow." : "Widen your area or budget, or check back tomorrow."}
      action={<Button loading={restarting} onClick={startAgain}>Start again</Button>}
    />
  );
  const undecided = people.filter((h) => !deck.has(h.id));

  const filterProps: Omit<ComponentProps<typeof FilterControl>, "trigger"> = {
    about: "homie",
    count: (f, unknown) => filterHomies(undecided, f, unknown).length,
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
                  onSwiped={(h, direction) => void swiped(h, direction)}
                  onUndo={undoLast}
                  controlRef={fly}
                  empty={homies.length === 0 ? nobody : seenAll}
                />
              </div>
              {deck.current && (
                <aside key={deck.current.id} aria-label={`About ${deck.current.name}`} className="hidden w-85 shrink-0 animate-rise self-start overflow-y-auto rounded-card bg-surface p-6 shadow-card lg:block lg:max-h-full xl:w-auto xl:max-w-120 xl:min-w-0 xl:flex-1 xl:shrink xl:p-4">
                  <HomieDetails homie={deck.current} mine={mine} />
                </aside>
              )}
            </div>
          ) : deck.left.length === 0 ? (
            <div className="clear-space flex-1">{homies.length === 0 ? nobody : seenAll}</div>
          ) : (
            <ul className="grid min-w-0 flex-1 content-start gap-4 pt-1 pb-6 md:grid-cols-2">
              {deck.left.map((h) => <li key={h.id} className="min-w-0 animate-rise"><HomieRow homie={h} onOpen={() => setOpen(h)} /></li>)}
            </ul>
          )}
          <SideRail
            feed={<HappeningCard items={HAPPENINGS} sample onOpen={setNews} />}
            promo={!ME.verified}
            search={
              <SearchSummary
                filters={filters} moveIn={real ? real.moveIn : ME.moveIn} count={deck.left.length} samples={deck.left.some((h) => h.sample)}
                edit={<FilterControl {...filterProps} trigger={(start) => <button type="button" onClick={start} className="min-h-11 shrink-0 font-display text-small font-semibold text-primary underline underline-offset-2 transition active:opacity-70">Edit filters</button>} />}
              />
            }
          />
        </div>
      </div>

      <BottomSheet open={open !== null} onClose={() => setOpen(null)} title={profile ? nameAge(profile) : "Homie"}
        footer={profile && (
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" icon={<X size={20} strokeWidth={2.6} aria-hidden="true" />} onClick={() => choose(profile, "left")}>Pass</Button>
            <Button className="flex-1" icon={<Hand size={20} aria-hidden="true" />} onClick={() => choose(profile, "right")}>Homie</Button>
          </div>
        )}
      >
        {profile && <HomieDetails homie={profile} mine={mine} />}
        {profile && real && !profile.sample && <div className="mt-4 text-center"><Button variant="ghost" icon={<Flag size={18} aria-hidden="true" />} onClick={() => { setSafety(profile); setOpen(null); }}>Block or report</Button></div>}
      </BottomSheet>
      <SafetySheet open={safety !== null} onClose={() => setSafety(null)} person={concern ?? { id: "", name: "" }} onGone={() => { if (concern) { deck.settle(concern.id); dropHomie(concern.id); } }} />
      <MatchMoment homie={moment?.homie ?? null} chat={moment?.chat ?? "/chats"} me={{ photo: real?.photo, lifestyle: mine }} onClose={() => setMoment(null)} />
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
      art={<ClayArt name="homie" />}
      title="No homies to show yet"
      body={`We're just getting started. When someone new fits you, they'll show up here.${hidden?.fix ? ` ${hidden.why}` : ""}`}
      action={link ? <Link href={link.href} className={buttonClass()}>{link.label}</Link> : <TryAgain>Check again</TryAgain>}
    />
  );
}
