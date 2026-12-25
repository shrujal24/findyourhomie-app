"use client";

import { useEffect, useRef, useState } from "react";

export type SwipeDirection = "left" | "right";
/** `final` can't be undone, such as a match. */
type Decision = { id: string; direction: SwipeDirection; final?: boolean };

/** Remembers which cards were swiped, by id, so changing filters never loses your place. */
export function useDeck<T extends { id: string }>(items: T[]) {
  const [history, setHistory] = useState<Decision[]>([]);
  const [returning, setReturning] = useState<Decision | null>(null);

  // The newest history, for an Undo tapped on a message that was made before the last swipe was drawn.
  const latest = useRef(history);
  useEffect(() => { latest.current = history; }, [history]);

  const remaining = items.filter((item) => !history.some((h) => h.id === item.id));
  const last = history.at(-1);

  return {
    current: remaining[0] as T | undefined,
    next: remaining[1] as T | undefined,
    /** Everyone still to decide on. */
    left: remaining,
    has: (id: string) => history.some((h) => h.id === id),
    canUndo: last !== undefined && !last.final,
    /** The card that was just undone, so it can fly back in from where it left. */
    returning,
    decide(id: string, direction: SwipeDirection) {
      setReturning(null);
      setHistory((h) => (h.some((d) => d.id === id) ? h : [...h, { id, direction }]));
    },
    /** Decided for good, whether or not it was undone in the meantime. */
    settle(id: string) {
      setHistory((h) => [...h.filter((d) => d.id !== id), { id, direction: "right", final: true }]);
    },
    /** Puts one card back, such as when a swipe couldn't be saved. */
    restore(id: string) {
      setReturning(latest.current.find((d) => d.id === id) ?? null);
      setHistory((h) => h.filter((d) => d.id !== id));
    },
    undo(): Decision | null {
      const last = latest.current.at(-1);
      if (!last || last.final) return null;
      setReturning(last);
      setHistory((h) => h.filter((d) => d !== last));
      return last;
    },
    /** Starts again. `keep` says which decisions stand. */
    reset(keep: (id: string, direction: SwipeDirection) => boolean = () => false) {
      setReturning(null);
      setHistory((h) => h.filter((d) => d.final || keep(d.id, d.direction)));
    },
  };
}

export type Deck<T extends { id: string }> = ReturnType<typeof useDeck<T>>;
