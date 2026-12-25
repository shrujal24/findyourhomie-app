"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { PhotoSource } from "@/lib/types";
import { Photo } from "./photo";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A row of photos to swipe through. The browser does the scrolling and snapping, so it follows the finger. */
function Reel({ photos, name, start = 0, fill = false, onOpen }: { photos: PhotoSource[]; name: string; start?: number; fill?: boolean; onOpen?: (at: number) => void }) {
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(start);
  useEffect(() => { const el = row.current; if (el && start) el.scrollLeft = start * el.clientWidth; }, [start]);
  const go = (to: number) => { const el = row.current; el?.scrollTo({ left: to * el.clientWidth, behavior: reduced() ? "instant" : "smooth" }); };
  const arrow = "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-surface text-ink shadow-sticker transition active:scale-90 md:grid";
  return (
    <div className={cn("relative", fill && "h-full")}>
      <ul ref={row} aria-label={`Photos of ${name}`} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))} className={cn("no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain", fill ? "h-full" : "aspect-[4/3] rounded-panel")}>
        {photos.map((photo, i) => (
          <li key={photo.src} className="relative h-full w-full shrink-0 snap-center">
            {fill
              // eslint-disable-next-line @next/next/no-img-element -- already the right size, and shown whole.
              ? <img src={photo.src} alt={`${name}, photo ${i + 1} of ${photos.length}`} className="size-full object-contain" />
              // The first one, and its neighbour, are enough to start with.
              : Math.abs(i - at) < 2 && <Photo photo={photo} alt={`${name}, photo ${i + 1} of ${photos.length}`} sizes="440px" className="size-full" fallback={<div className="grid size-full place-items-center bg-surface-soft text-small text-ink-soft">This photo didn&apos;t load</div>} />}
            {onOpen && <button type="button" aria-label={`See photo ${i + 1} full screen`} onClick={() => onOpen(i)} className="absolute inset-0 focus-visible:-outline-offset-3" />}
          </li>
        ))}
      </ul>
      {photos.length > 1 && (
        <>
          {at > 0 && <button type="button" aria-label="Previous photo" onClick={() => go(at - 1)} className={cn(arrow, "left-3")}><ChevronLeft size={22} aria-hidden="true" /></button>}
          {at < photos.length - 1 && <button type="button" aria-label="Next photo" onClick={() => go(at + 1)} className={cn(arrow, "right-3")}><ChevronRight size={22} aria-hidden="true" /></button>}
          <p className={cn("pointer-events-none absolute right-3 rounded-full bg-ink px-3 py-1 text-caption font-semibold text-surface tabular-nums", fill ? "bottom-[max(16px,env(safe-area-inset-bottom))]" : "bottom-3")}>{at + 1} of {photos.length}</p>
        </>
      )}
    </div>
  );
}

/** Photos to swipe through. Tapping one opens it full screen. */
export function Gallery({ photos, name, className }: { photos: PhotoSource[]; name: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => { if (open !== null && !dialog.current?.open) dialog.current?.showModal(); }, [open]);
  // Closes it if the page is hidden or removed while it is up.
  useEffect(() => { const el = dialog.current; return () => el?.close(); }, []);
  if (photos.length === 0) return null;
  return (
    <div className={className}>
      <Reel photos={photos} name={name} onOpen={setOpen} />
      <dialog ref={dialog} aria-label={`Photos of ${name}`} onClose={(e) => { e.stopPropagation(); setOpen(null); }} className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-ink p-0">
        {open !== null && <Reel fill photos={photos} name={name} start={open} />}
        <button type="button" aria-label="Close photos" onClick={() => dialog.current?.close()} className="absolute top-[max(16px,env(safe-area-inset-top))] right-4 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-float transition active:scale-90"><X size={22} aria-hidden="true" /></button>
      </dialog>
    </div>
  );
}
