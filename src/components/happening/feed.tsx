"use client";

import { CalendarDays, ChevronRight, House, MapPin, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { Fact } from "@/components/cards/fact";
import { RoomDetails } from "@/components/cards/room-cards";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { PillChoice } from "@/components/ui/chips";
import { Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { money } from "@/lib/filters";
import { actionOf, ago, agoShort, type Happening, type HappeningKind } from "@/lib/happening";
import { ROOMS } from "@/lib/mock-data";

const TONE: Record<HappeningKind, string> = { win: "bg-surface-warm", team: "bg-mint", room: "bg-surface-soft", joined: "bg-sage" };

function Badge({ item }: { item: Happening }) {
  return (
    <span aria-hidden="true" className={cn("grid size-10 shrink-0 place-items-center rounded-full font-display text-small font-semibold", TONE[item.kind])}>
      {item.badge ?? <House size={18} />}
    </span>
  );
}

/** Says plainly whether the feed is real. It only reads "Live" once the backend feeds it. */
export function FeedStatus({ sample }: { sample: boolean }) {
  return sample
    ? <span className="shrink-0 rounded-full bg-surface-soft px-2 py-1 text-caption font-semibold">Sample</span>
    : <span className="flex shrink-0 items-center gap-2 text-caption font-semibold text-primary"><Dot />Live</span>;
}

/** Gives one soft ring each time it appears, then rests. */
function Dot() {
  return (
    <span aria-hidden="true" className="relative size-2 shrink-0">
      <span className="absolute inset-0 animate-ring rounded-full bg-primary" />
      <span className="absolute inset-0 rounded-full bg-primary" />
    </span>
  );
}

type RowProps = { item: Happening; onOpen: (item: Happening) => void; card?: boolean };

/** One line of news. Only the ones that lead somewhere can be tapped. */
function Row({ item, onOpen, card = false }: RowProps) {
  const action = actionOf(item);
  return (
    <li className={cn("relative flex items-center gap-3", card ? "rounded-panel bg-canvas p-3" : "border-t border-line py-2", action && "transition has-[button:active]:opacity-70")}>
      <Badge item={item} />
      <div className="min-w-0 flex-1">
        <p className="text-small"><b className="font-semibold">{item.who}</b> {item.what}</p>
        <p className="text-caption text-ink-soft">
          {item.city}, {ago(item.minutesAgo)}
        </p>
      </div>
      {action && (
        <>
          <span aria-hidden="true" className={cn("shrink-0 text-caption font-semibold text-primary", card ? "rounded-full bg-surface-soft px-3 py-2" : "underline underline-offset-2")}>{action}</span>
          {/* Covers the row, so the whole line is easy to tap. */}
          <button type="button" aria-label={`${action}: ${item.who} ${item.what}`} onClick={() => onOpen(item)} className={cn("absolute inset-0", card && "rounded-panel")} />
        </>
      )}
    </li>
  );
}

type FeedProps = { items?: Happening[]; sample: boolean; onOpen: (item: Happening) => void };

/** The feed on desktop: the five newest. No items yet means it is still loading. */
export function HappeningCard({ items, sample, onOpen }: FeedProps) {
  return (
    <section aria-labelledby="happening-title" className="rounded-panel bg-surface px-4 pt-4 pb-2 shadow-card">
      <div className="flex items-center justify-between gap-2 pb-2">
        <h2 id="happening-title" className="text-lead font-semibold">Happening near you</h2>
        <FeedStatus sample={sample} />
      </div>
      {!items ? (
        <div role="status" aria-label="Loading">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3 border-t border-line py-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-1/2" /></div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Quiet />
      ) : (
        <ul>{items.slice(0, 5).map((item) => <Row key={item.id} item={item} onOpen={onOpen} />)}</ul>
      )}
    </section>
  );
}

const Quiet = () => <p className="border-t border-line py-4 text-small text-ink-soft">All quiet nearby. New rooms and teams will show up here.</p>;

const READ_MS = 7500;

/**
 * One line of news on phones and tablets; a tap opens the whole feed. It moves to the next item every 7.5
 * seconds, and waits while a mouse is over it, the keyboard is on it or a sheet is open. With reduced motion
 * the words still change, but nothing slides.
 */
export function HappeningTicker({ items, sample, busy, onOpen, className }: { items: Happening[]; sample?: boolean; busy: boolean; onOpen: () => void; className?: string }) {
  const [turn, setTurn] = useState(0);
  const [held, setHeld] = useState(false);
  const count = Math.min(items.length, 5);

  useEffect(() => {
    if (busy || held || count < 2) return;
    const timer = setTimeout(() => setTurn(turn + 1), READ_MS);
    return () => clearTimeout(timer);
  }, [turn, busy, held, count]);

  if (count === 0) return null;
  const item = items[turn % count];
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHeld(true); }}
      onPointerLeave={() => setHeld(false)}
      // Only for the keyboard: closing the feed hands focus back here, and that must not stop the news.
      onFocus={(e) => setHeld(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
      className={cn("h-12 min-w-0 items-center gap-3 overflow-hidden rounded-full bg-surface px-4 text-left text-small shadow-sticker transition duration-fast active:scale-[0.98]", className)}
    >
      <span className="sr-only">Happening near you:</span>
      <Dot key={turn} />
      <span key={item.id + turn} className={cn("line-clamp-2 min-w-0 flex-1 leading-tight", turn > 0 && "animate-rise")}><b className="font-semibold">{item.who}</b> {item.short}</span>
      <span className={cn("shrink-0 text-caption", sample ? "rounded-full bg-surface-soft px-2 py-1 font-semibold" : "text-ink-soft")}>{sample ? "Sample" : agoShort(item.minutesAgo)}</span>
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-ink-soft" />
    </button>
  );
}

const SHOW = [
  { value: "all", label: "All" },
  { value: "team", label: "Teams" },
  { value: "room", label: "New rooms" },
  { value: "win", label: "Wins" },
] as const;

/** The whole feed, from the ticker. The list has a set height, so changing the filter never moves the sheet. */
export function HappeningSheet({ open, onClose, items, sample, onOpen }: { open: boolean; onClose: () => void } & FeedProps & { items: Happening[] }) {
  const [show, setShow] = useState<(typeof SHOW)[number]["value"]>("all");
  const shown = items.filter((h) => show === "all" || h.kind === show);
  const cities = new Intl.ListFormat("en-CA").format([...new Set(items.map((h) => h.city))]);
  return (
    <BottomSheet open={open} onClose={onClose} title="Happening near you" footer={<p className="text-center text-caption text-ink-soft">Only people who choose to share their wins appear here.</p>}>
      <div className="flex h-[60dvh] flex-col">
        <div className="flex items-center justify-between gap-3 text-small text-ink-soft"><p>{cities}</p><FeedStatus sample={sample} /></div>
        <div className="pt-3 pb-4"><PillChoice legend="Show" hideLegend options={SHOW} value={show} onChange={setShow} /></div>
        {shown.length === 0
          ? <Quiet />
          : <ul key={show} className="flex min-h-0 flex-1 animate-rise flex-col gap-2 overflow-y-auto overscroll-contain">{shown.map((h) => <Row key={h.id} item={h} onOpen={onOpen} card />)}</ul>}
      </div>
    </BottomSheet>
  );
}

/** What a tapped item opens: the team, or the room. */
export function HappeningDetails({ item, onClose }: { item: Happening | null; onClose: () => void }) {
  const toast = useToast();
  const room = ROOMS.find((r) => r.id === item?.roomId);
  const team = item?.team;
  return (
    <BottomSheet
      open={item !== null}
      onClose={onClose}
      title={team?.names ?? room?.title ?? "Happening near you"}
      footer={team && <Button full onClick={() => { onClose(); toast({ text: "Joining a team isn't open yet. This is a preview, so nothing was sent." }); }}>Ask to join</Button>}
    >
      {room && <RoomDetails room={room} />}
      {team && (
        <div className="space-y-4">
          <p className="rounded-panel bg-surface-warm p-4 leading-relaxed">{team.about}</p>
          <ul className="grid gap-2">
            <Fact icon={<MapPin size={18} />}>{team.area}</Fact>
            <Fact icon={<Wallet size={18} />}>{money(team.budget[0])} to {money(team.budget[1])} each</Fact>
            <Fact icon={<CalendarDays size={18} />}>Move in {team.moveIn}</Fact>
          </ul>
        </div>
      )}
    </BottomSheet>
  );
}
