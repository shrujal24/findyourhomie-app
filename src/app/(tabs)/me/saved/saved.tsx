"use client";

import { Bookmark } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { SampleTag } from "@/components/cards/homie-cards";
import { NoRoomPhoto, RoomDetails } from "@/components/cards/room-cards";
import { useAppState } from "@/components/shell/app-state";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { Photo } from "@/components/ui/photo";
import { money } from "@/lib/filters";
import type { Room } from "@/lib/types";
import { useLast } from "@/lib/use-last";

export function Saved({ rooms }: { rooms: (Room & { open: boolean })[] }) {
  const { saves, toggleSaved } = useAppState();
  const [sample, setSample] = useState<Room | null>(null);
  const shown = useLast(sample);
  // Saved a moment ago first, then what our server has.
  const list: (Room & { open?: boolean })[] = [...Object.values(saves).filter((s) => s.keep && !rooms.some((r) => r.id === s.room.id)).map((s) => s.room), ...rooms.filter((r) => saves[r.id]?.keep !== false)];
  if (list.length === 0) return <EmptyState art={<ClayArt name="armchair" />} title="Nothing saved yet" body="Tap the bookmark on a room to keep it here." action={<Link href="/rooms" className={buttonClass()}>Browse rooms</Link>} />;
  const cover = "absolute inset-0 rounded-card";
  return (
    <>
      <ul className="grid gap-4 xl:grid-cols-2">
        {list.map((r) => (
          <li key={r.id} className="relative flex min-w-0 items-center gap-4 rounded-card bg-surface p-3 shadow-card">
            <Photo alwaysFill photo={r.photo} alt="" sizes="84px" className="size-21 shrink-0 rounded-panel" fallback={<NoRoomPhoto room={r} />} />
            <div className="min-w-0 flex-1">
              <h2 className="line-clamp-2 text-lead leading-tight font-semibold break-words">{r.title}</h2>
              <p className="mt-1 text-small text-ink-soft">{money(r.price)} / month<br />{r.area}</p>
              {r.open === false ? <p className="mt-1 w-fit rounded-full bg-surface-warm px-3 py-1 text-small font-semibold">Not open right now</p> : <p className="flex items-center gap-2 text-small">{r.moveIn}{r.sample && <SampleTag />}</p>}
            </div>
            {r.sample ? <button type="button" aria-label={`See details for ${r.title}`} onClick={() => setSample(r)} className={cover} /> : r.open !== false && <Link href={`/r/${r.id}`} aria-label={`See details for ${r.title}`} className={cover} />}
            <button type="button" onClick={() => toggleSaved({ ...r, saved: true })} aria-label={`Remove ${r.title} from saved`} className="relative grid size-11 shrink-0 place-items-center rounded-full transition active:scale-90"><Bookmark size={21} className="fill-accent text-accent" aria-hidden="true" /></button>
          </li>
        ))}
      </ul>
      <BottomSheet glass open={sample !== null} onClose={() => setSample(null)} title={shown?.title ?? "Room"}>{shown && <RoomDetails room={shown} />}</BottomSheet>
    </>
  );
}
