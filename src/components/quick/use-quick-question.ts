"use client";

import { useState } from "react";
import type { SwipeDirection } from "@/components/cards/use-deck";
import type { QuickId } from "@/lib/quick-questions";

// Never in the way: a few swipes first, one question at a time, a handful a day, and "Not now" is remembered.
const FIRST_AFTER = 3, THEN_EVERY = 6, A_DAY = 4, MINUTES_IN = 3;
/** This many passes in a row suggests something matters to them that we don't know yet. */
const PICKY = 5;
const DAY_MS = 86_400_000, STORE = "fyh-quick";

type Kept = { day: string; asked: number; later: Partial<Record<QuickId, number>> };
const dayOf = (at: number) => new Date(at).toDateString();
function read(now: number): Kept {
  try {
    const kept = JSON.parse(localStorage.getItem(STORE) ?? "null") as Kept | null;
    if (kept) return { day: dayOf(now), asked: kept.day === dayOf(now) ? kept.asked : 0, later: kept.later ?? {} };
  } catch { /* Storage is off or was changed by hand. Start fresh. */ }
  return { day: dayOf(now), asked: 0, later: {} };
}
function write(kept: Kept) { try { localStorage.setItem(STORE, JSON.stringify(kept)); } catch { /* It only means we may ask again sooner. */ } }

// Shared by Homies and Rooms, for as long as the app is open. `open` lives here too, because an Undo button in a
// message was made before the question appeared, so it can't see it in the hook's state.
const use = { since: 0, swipes: 0, passes: 0, open: false };

/** Decides when a deck shows a question, and which. `left` is what they haven't answered, most useful first. */
export function useQuickQuestion(left: QuickId[] = []) {
  const [showing, setShowing] = useState<QuickId | null>(null);

  /** Call after each swipe that needs nothing else from them. */
  function swiped(direction: SwipeDirection) {
    const now = Date.now();
    use.since ||= now;
    use.swipes++;
    use.passes = direction === "left" ? use.passes + 1 : 0;
    if (!left.length || showing) return;
    const kept = read(now);
    const due = kept.asked === 0 ? use.swipes >= FIRST_AFTER || now - use.since > MINUTES_IN * 60_000 : use.swipes >= THEN_EVERY;
    if (!due || kept.asked >= A_DAY) return;
    const open = left.filter((id) => (kept.later[id] ?? 0) < now);
    const next = use.passes >= PICKY && open.includes("deal-breakers") ? "deal-breakers" : open[0];
    if (!next) return;
    use.swipes = 0;
    use.passes = 0;
    write({ ...kept, asked: kept.asked + 1 });
    use.open = true;
    setShowing(next);
  }
  /** A swipe was undone: it no longer counts, and a question that just came up makes way for the card until the next swipe. */
  function undone() {
    if (use.open) {
      const kept = read(Date.now());
      write({ ...kept, asked: Math.max(0, kept.asked - 1) });
    }
    use.swipes = use.open ? THEN_EVERY - 1 : Math.max(0, use.swipes - 1);
    use.passes = 0;
    use.open = false;
    setShowing(null);
  }
  /** Closes the card. `later` leaves that question alone for a few days. */
  function close(later: boolean) {
    const now = Date.now(), kept = read(now);
    if (later && showing) write({ ...kept, later: { ...kept.later, [showing]: now + 3 * DAY_MS } });
    use.open = false;
    setShowing(null);
  }
  return { showing, swiped, undone, close };
}
