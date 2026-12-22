"use client";

import { useState } from "react";

export type SwipeDirection = "left" | "right";
type Decision = { id: string; direction: SwipeDirection };

/** Remembers which cards were swiped, by id, so changing filters never loses your place. */
export function useDeck<T extends { id: string }>(items: T[]) {
  const [history, setHistory] = useState<Decision[]>([]);
  const [returning, setReturning] = useState<Decision | null>(null);

  const remaining = items.filter((item) => !history.some((h) => h.id === item.id));

  return {
    current: remaining[0] as T | undefined,
    next: remaining[1] as T | undefined,
    remaining: remaining.length,
    canUndo: history.length > 0,
    /** The card that was just undone, so it can fly back in from where it left. */
    returning,
    decide(id: string, direction: SwipeDirection) {
      setReturning(null);
      setHistory((h) => (h.some((d) => d.id === id) ? h : [...h, { id, direction }]));
    },
    undo() {
      const last = history.at(-1);
      if (!last) return;
      setReturning(last);
      setHistory((h) => h.slice(0, -1));
    },
    reset() {
      setReturning(null);
      setHistory([]);
    },
  };
}

export type Deck<T extends { id: string }> = ReturnType<typeof useDeck<T>>;
