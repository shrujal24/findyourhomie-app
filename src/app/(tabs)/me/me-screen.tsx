"use client";

import { BadgeCheck, Bookmark, ChevronRight, Download, Palette } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { LifestyleChips } from "@/components/ui/chips";
import { Segmented } from "@/components/ui/segmented";
import { money } from "@/lib/filters";
import { ME, ROOMS } from "@/lib/mock-data";

const STATUS_NOTE = {
  looking: "Homies nearby can see you.",
  open: "You're visible, but in no rush.",
  found: "You're hidden from the deck. Congrats!",
};
const STRENGTH = 80;

export function MeScreen() {
  const { savedRooms, openInstall } = useAppState();
  const [status, setStatus] = useState<keyof typeof STATUS_NOTE>("looking");
  const saved = ROOMS.filter((r) => savedRooms.includes(r.id));
  const row = "flex min-h-15 w-full items-center gap-3.5 px-4 py-3 text-left transition hover:bg-surface-soft focus-visible:-outline-offset-3";

  return (
    <>
      <TopBar title="Me" />
      <div className="grid max-w-5xl gap-5 px-(--gutter) pt-1 pb-8 lg:grid-cols-2 lg:items-start">
        <section className="rounded-card bg-surface p-2.5 shadow-card">
          <HomieArt look={ME.look} className="h-56 w-full rounded-panel" />
          <div className="px-2.5 pt-3.5 pb-3">
            <h2 className="flex items-center gap-1.5 text-[26px] font-semibold">{ME.name}, {ME.age} <BadgeCheck size={22} className="text-primary" role="img" aria-label="Verified" /></h2>
            <p className="text-ink-soft">{ME.role}</p>
            <p className="mt-1">{ME.area}, {money(ME.budget[0])} to {money(ME.budget[1])}, from {ME.moveIn}</p>
            <p className="mt-3 leading-relaxed">{ME.bio}</p>
            <LifestyleChips ids={ME.lifestyle} size="sm" className="mt-4" />
          </div>
        </section>

        <div className="grid gap-5">
          <section className="rounded-card bg-surface p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">Profile strength</h2>
              <span className="font-display font-semibold">{STRENGTH}%</span>
            </div>
            <div role="meter" aria-label="Profile strength" aria-valuenow={STRENGTH} aria-valuemin={0} aria-valuemax={100} className="mt-2.5 h-3 rounded-full bg-surface-soft">
              <div className="h-full rounded-full bg-primary" style={{ width: `${STRENGTH}%` }} />
            </div>
            <p className="mt-2.5 text-sm text-ink-soft">Add two more photos to finish it off.</p>
          </section>

          <section className="rounded-card bg-surface p-5 shadow-card">
            <h2 className="mb-3 text-lg font-semibold">Are you looking?</h2>
            <Segmented label="Looking status" value={status} onChange={setStatus} options={[{ value: "looking", label: "Looking" }, { value: "open", label: "Open" }, { value: "found", label: "Found" }]} />
            <p className="mt-3 text-sm text-ink-soft" aria-live="polite">{STATUS_NOTE[status]}</p>
          </section>

          <div className="overflow-hidden rounded-card bg-surface shadow-card">
            <Link href="/rooms" className={row}>
              <Bookmark size={22} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Saved rooms</span>
                <span className="block truncate text-sm text-ink-soft">{saved.length ? saved.map((r) => r.title).join(", ") : "None yet. Tap the bookmark on a room."}</span>
              </span>
              <span className="font-semibold">{saved.length}</span>
            </Link>
            <button type="button" onClick={openInstall} className={`${row} border-t border-line`}>
              <Download size={22} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="flex-1 font-semibold">Add to home screen</span>
              <ChevronRight size={20} className="text-ink-soft" aria-hidden="true" />
            </button>
            <Link href="/styleguide" className={`${row} border-t border-line`}>
              <Palette size={22} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="flex-1 font-semibold">Style guide</span>
              <ChevronRight size={20} className="text-ink-soft" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
