"use client";

import { X } from "lucide-react";
import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { Verified } from "@/components/cards/homie-cards";
import { Button, IconButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { describeSearch } from "@/lib/filters";
import type { Filters } from "@/lib/types";

const KEY = "fyh-verify-hidden-until";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const listeners = new Set<() => void>();
let hiddenUntil = 0; // Also covers private browsing, where storage can be blocked.

function isHidden() {
  try { hiddenUntil = Math.max(hiddenUntil, Number(localStorage.getItem(KEY)) || 0); } catch {}
  return Date.now() < hiddenUntil;
}
function hideForAWeek() {
  hiddenUntil = Date.now() + WEEK;
  try { localStorage.setItem(KEY, String(hiddenUntil)); } catch {}
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Offers the blue tick. Closing it hides it for 7 days. */
export function VerifyPromo({ onHide }: { onHide?: () => void }) {
  const toast = useToast();
  const hidden = useSyncExternalStore(subscribe, isHidden, () => false);
  if (hidden) return null;
  return (
    <section aria-labelledby="verify-title" className="relative rounded-panel bg-surface-soft p-4 shadow-card">
      <div className="flex items-start gap-2 pr-8">
        <Verified decorative />
        <h2 id="verify-title" className="text-body font-semibold">Owners reply faster to verified homies</h2>
      </div>
      <p className="mt-1 mb-3 text-small">Get the blue tick with a quick ID check. CA$5, one time.</p>
      <Button onClick={() => toast({ text: "ID checks aren't open yet. Nothing was charged." })}>Get verified</Button>
      <span className="absolute top-1 right-1"><IconButton label="Hide for 7 days" tone="soft" onClick={() => { hideForAWeek(); onHide?.(); }}><X size={18} aria-hidden="true" /></IconButton></span>
    </section>
  );
}

/** The search in words, with the way to change it. */
export function SearchSummary({ filters, moveIn, count, samples = false, edit }: { filters: Filters; moveIn?: string; count: number; /** Some of them are made up, and it says so. */ samples?: boolean; edit: ReactNode }) {
  return (
    <section aria-labelledby="search-title" className="rounded-panel bg-surface px-4 pt-4 pb-2 shadow-card">
      <h2 id="search-title" className="text-body font-semibold">Your search</h2>
      <p className="mt-1 text-small">{describeSearch(filters)}.{moveIn && ` Moving in ${moveIn}.`}</p>
      <div className="flex items-center justify-between gap-3">
        <p role="status" className="text-small">{count === 0 ? "No homies match yet" : <><b className="font-semibold text-primary">{count} {count === 1 ? "homie" : "homies"}</b> {count === 1 ? "matches" : "match"}{samples && ", samples included"}</>}</p>
        {edit}
      </div>
    </section>
  );
}

/** The right-hand column beside the deck, from 1280px. It scrolls by itself on short windows. */
export function SideRail({ feed, promo, search }: { feed: ReactNode; promo: boolean; search: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  return (
    // The extra width and padding leave room for the shadows, which scrolling would cut off.
    <aside ref={ref} tabIndex={-1} aria-label="Around you" className="no-scrollbar sticky top-0 -mx-4 -mt-1 hidden max-h-[min(100%,100dvh)] w-93 shrink-0 flex-col gap-3 self-start overflow-y-auto px-4 pt-1 pb-12 outline-none *:shrink-0 xl:flex">
      {feed}
      {promo && <VerifyPromo onHide={() => ref.current?.focus({ preventScroll: true })} />}
      {search}
    </aside>
  );
}
