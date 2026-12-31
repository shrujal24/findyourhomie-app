"use client";

import { Undo2, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { DURATION, EASE } from "@/lib/tokens";
import type { Deck, SwipeDirection } from "./use-deck";

type Props<T extends { id: string }> = {
  label: string;
  deck: Deck<T>;
  renderCard: (item: T) => ReactNode;
  onSwiped: (item: T, direction: SwipeDirection) => void;
  yes: { label: string; icon: ReactNode };
  empty: ReactNode;
  /** Fills the width it is given on computers, instead of staying phone-shaped. */
  wide?: boolean;
  /** Something to answer before the next card. It covers the card, and swiping waits for it. */
  over?: ReactNode;
  /** Undo, when there is more to do than bring the card back. */
  onUndo?: () => void;
  /** Lets the page swipe the top card, such as from an open profile. */
  controlRef?: RefObject<((direction: SwipeDirection) => void) | null>;
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Generic swipe deck. Drag, tap the buttons, or use the arrow keys (Backspace undoes).
 * While dragging we write styles straight to the element instead of using React state,
 * so there is no re-render per frame and it stays smooth on older phones.
 */
export function SwipeDeck<T extends { id: string }>({ label, deck, renderCard, onSwiped, yes, empty, onUndo, controlRef, wide = false, over }: Props<T>) {
  const cardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; t: number; active: boolean } | null>(null);
  const moved = useRef(false);
  const busy = useRef(false);
  const { current, next, returning } = deck;

  // An undone card slides back in from the side it left.
  useEffect(() => {
    if (!returning || !cardRef.current || reducedMotion()) return;
    const from = returning.direction === "right" ? 1 : -1;
    cardRef.current.animate(
      [{ transform: `translateX(${from * 120}%) rotate(${from * 14}deg)` }, { transform: "none" }],
      { duration: DURATION.base, easing: EASE.out },
    );
  }, [returning]);

  function paint(dx: number) {
    const el = cardRef.current;
    if (!el) return;
    const pull = Math.min(1, Math.abs(dx) / 110);
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 22}deg)` : "";
    el.style.setProperty("--yes", dx > 0 ? String(pull) : "0");
    el.style.setProperty("--no", dx < 0 ? String(pull) : "0");
  }

  async function fly(direction: SwipeDirection) {
    const el = cardRef.current;
    if (!el || !current || busy.current || over) return;
    busy.current = true;
    const sign = direction === "right" ? 1 : -1;
    el.style.setProperty(direction === "right" ? "--yes" : "--no", "1");
    const start = el.style.transform || "none";
    const end = reducedMotion()
      ? { transform: start, opacity: 0 }
      : { transform: `translateX(${sign * (window.innerWidth / 2 + el.offsetWidth)}px) rotate(${sign * 18}deg)`, opacity: 1 };
    try {
      await el.animate([{ transform: start, opacity: 1 }, end], { duration: DURATION.base, easing: EASE.exit, fill: "forwards" }).finished;
    } catch {
      // The animation was cancelled; the decision still counts.
    }
    busy.current = false;
    deck.decide(current.id, direction);
    onSwiped(current, direction);
  }

  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = (direction) => void fly(direction);
    return () => { controlRef.current = null; };
  });

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (busy.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, active: false };
    moved.current = false;
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return;
      d.active = true;
      moved.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    paint(dx);
  }
  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    const dx = e.clientX - d.x;
    const speed = dx / Math.max(1, e.timeStamp - d.t);
    const far = Math.abs(dx) > Math.min(140, e.currentTarget.offsetWidth * 0.3);
    const flick = Math.abs(speed) > 0.55 && Math.abs(dx) > 40;
    if (e.type === "pointerup" && (far || flick)) {
      void fly(dx > 0 ? "right" : "left");
      return;
    }
    const from = e.currentTarget.style.transform;
    paint(0);
    if (!reducedMotion())
      e.currentTarget.animate([{ transform: from }, { transform: "none" }], { duration: DURATION.slow, easing: EASE.spring });
  }
  // A drag ends with a click event; swallow it so it doesn't open the profile.
  function onClickCapture(e: MouseEvent) {
    if (!moved.current) return;
    moved.current = false;
    e.stopPropagation();
    e.preventDefault();
  }
  function undo() {
    if (busy.current || over || !deck.canUndo) return;
    if (onUndo) onUndo(); else deck.undo();
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowRight") void fly("right");
    else if (e.key === "ArrowLeft") void fly("left");
    else if (e.key === "Backspace") undo();
    else return;
    e.preventDefault();
  }

  return (
    <div role="group" aria-label={label} onKeyDown={onKeyDown} className={cn("mx-auto flex size-full min-h-0 max-w-105 flex-col", wide ? "lg:max-w-none" : "xl:max-w-115")}>
      <div className="relative min-h-0 flex-1 animate-deal">
        {!current && <div className="absolute inset-0 grid animate-rise overflow-y-auto"><div className="clear-space self-start">{empty}</div></div>}
        {[next, current].map((item) => {
          if (!item) return null;
          const top = item === current, usable = top && !over;
          return (
            <div
              key={item.id}
              ref={top ? cardRef : undefined}
              inert={!usable}
              onPointerDown={top ? onPointerDown : undefined}
              onPointerMove={top ? onPointerMove : undefined}
              onPointerUp={top ? onPointerUp : undefined}
              onPointerCancel={top ? onPointerUp : undefined}
              onClickCapture={top ? onClickCapture : undefined}
              onDragStart={(e) => e.preventDefault()}
              className={cn(
                "absolute inset-0 touch-pan-y select-none",
                "transition-[scale,translate] duration-base ease-out",
                top ? "z-10 cursor-grab active:cursor-grabbing" : "origin-bottom translate-y-2.5 scale-[0.94]",
              )}
            >
              {renderCard(item)}
              <Stamp side="yes">{yes.label}</Stamp>
              <Stamp side="no">Pass</Stamp>
            </div>
          );
        })}
        {over}
      </div>
      <SwipeActions
        yes={yes}
        disabled={!current || Boolean(over)}
        canUndo={deck.canUndo && !over}
        onPass={() => void fly("left")}
        onYes={() => void fly("right")}
        onUndo={undo}
      />
    </div>
  );
}

function Stamp({ side, children }: { side: "yes" | "no"; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      style={{ opacity: `var(--${side}, 0)` }}
      className={cn(
        "pointer-events-none absolute top-10 rounded-control border-4 px-6 py-2 font-display text-heading font-bold shadow-float",
        side === "yes" ? "left-6 -rotate-12 border-accent bg-primary text-on-primary" : "right-6 rotate-12 border-surface bg-surface text-ink",
      )}
    >
      {children}
    </span>
  );
}

type ActionsProps = { yes: { label: string; icon: ReactNode }; disabled?: boolean; canUndo: boolean; onPass?: () => void; onYes?: () => void; onUndo?: () => void };

export function SwipeActions({ yes, disabled = false, canUndo, onPass, onYes, onUndo }: ActionsProps) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold transition duration-fast active:scale-95 disabled:pointer-events-none disabled:opacity-45";
  // Page colour behind each button, so the drawing never shows through a faded one.
  const solid = "flex rounded-full bg-canvas";
  return (
    <div className="flex shrink-0 items-center justify-center gap-3 pt-6 pb-4 max-xs:gap-2 [@media(max-height:620px)]:pb-2">
      <span className={solid}><button type="button" aria-label="Undo last swipe" disabled={!canUndo} onClick={onUndo} className={cn(base, "group size-12 shrink-0 shadow-sticker border border-line bg-surface text-ink")}>
        <Undo2 size={21} className="transition duration-fast ease-spring group-active:-rotate-45" aria-hidden="true" />
      </button></span>
      <span className={solid}><button type="button" disabled={disabled} onClick={onPass} className={cn(base, "group h-14 shadow-sticker border-2 border-ink bg-surface px-6 max-xs:px-4 xs:min-w-25 text-ink")}>
        <X size={22} strokeWidth={2.6} className="transition duration-fast ease-spring group-active:rotate-90" aria-hidden="true" />Pass
      </button></span>
      <span className={solid}><button type="button" disabled={disabled} onClick={onYes} className={cn(base, "gold-edge group h-14 bg-primary px-6 max-xs:px-4 xs:min-w-32 text-on-primary hover:bg-primary-press")}>
        <span className="transition duration-fast ease-spring group-active:scale-125 group-active:-rotate-12">{yes.icon}</span>{yes.label}
      </button></span>
    </div>
  );
}
