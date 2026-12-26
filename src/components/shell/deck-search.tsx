"use client";

import { useEffect, useRef, useState } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { SearchBar } from "@/components/ui/fields";
import { finish, type IDEAS } from "@/lib/search";

/** When a search leaves nothing, or nothing new. */
export function NoneFound({ text, onClear }: { text: string; onClear: () => void }) {
  return <EmptyState art={<ClayArt name="backpack" />} title="Nothing new for that search" body={`We looked for “${text}”. Try fewer words, a nearby area or a bigger budget.`} action={<Button onClick={onClear}>Clear search</Button>} />;
}

/** Waits for a short pause in typing, so the cards don't change with every letter. */
const PAUSE = 250;

/** The search above a deck. Tapping it offers ideas, and typing offers ways to finish the word. It never says how many fit. */
export function DeckSearch({ kind, value, onSearch }: { kind: keyof typeof IDEAS; value: string; onSearch: (text: string) => void }) {
  const [text, setText] = useState(value), [given, setGiven] = useState(value), [busy, setBusy] = useState(false);
  const box = useRef<HTMLFormElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Cleared from outside, such as the button on an empty deck.
  if (value !== given) { setGiven(value); if (value === "") setText(""); }
  useEffect(() => () => clearTimeout(timer.current), []);
  const ideas = busy ? finish(kind, text) : [];

  function type(next: string) {
    setText(next);
    clearTimeout(timer.current);
    if (next === "") onSearch(""); else timer.current = setTimeout(() => onSearch(next), PAUSE);
  }
  function go(next: string) {
    clearTimeout(timer.current);
    setText(next);
    onSearch(next.trim());
    setBusy(false);
    box.current?.querySelector("input")?.blur(); // Puts the keyboard away, so the cards show.
  }

  return (
    <form
      ref={box} role="search" className="min-w-0 flex-1"
      onSubmit={(e) => { e.preventDefault(); go(text); }}
      onFocus={(e) => { if (e.target instanceof HTMLInputElement) setBusy(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setBusy(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setBusy(false); }}
    >
      <SearchBar label={kind === "homies" ? "Search homies" : "Search rooms"} placeholder={kind === "homies" ? "Area, budget, name" : "Area or budget"} value={text} onChange={type} />
      {ideas.length > 0 && (
        <div className="absolute inset-x-(--gutter) top-full mt-1 animate-rise rounded-panel bg-surface p-4 shadow-card lg:left-auto lg:w-112">
          <p className="mb-2 text-small text-ink-soft">{text.trim() ? "Did you mean" : "Try"}</p>
          <ul className="flex flex-wrap gap-2">
            {/* Pressing one must not take the focus first, or the list would close under the finger. */}
            {ideas.map((i) => <li key={i.label}><button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => go(i.text)} className="min-h-11 rounded-full bg-surface-soft px-4 text-small font-semibold transition duration-fast active:scale-95">{i.label}</button></li>)}
          </ul>
        </div>
      )}
    </form>
  );
}
