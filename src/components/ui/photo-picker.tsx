"use client";

import { ArrowLeft, CircleAlert, LoaderCircle, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { newId } from "@/lib/new-id";
import { shrinkPhoto } from "@/lib/shrink-photo";

export type Picked = { key: string; src: string | null; state: "saving" | "ready" | "failed"; path?: string; raw?: File; file?: Blob };
type Upload = (form: FormData) => Promise<{ path: string } | { problem: string }>;

/**
 * Photos for a listing. Each one is made small and uploaded as soon as it is chosen, one at a time. `onPaths` hears
 * about every change to the ones that are stored, in order.
 */
export function usePicker({ paths, srcOf, max, upload, onPaths, onGone }: { paths: string[]; srcOf: (path: string) => string; max: number; upload: Upload; onPaths: (paths: string[]) => void; onGone: (path: string) => void }) {
  const [items, draw] = useState<Picked[]>(() => paths.map((path) => ({ key: path, path, src: srcOf(path), state: "ready" })));
  const [trouble, setTrouble] = useState<string>();
  // The newest list, for uploads that finish long after the tap that started them.
  const list = useRef(items), queue = useRef<Promise<unknown>>(Promise.resolve());
  const set = (next: Picked[]) => { list.current = next; draw(next); onPaths(next.flatMap((i) => (i.state === "ready" && i.path ? [i.path] : []))); };
  const patch = (key: string, change: Partial<Picked>) => set(list.current.map((i) => (i.key === key ? { ...i, ...change } : i)));

  async function send(key: string) {
    const item = list.current.find((i) => i.key === key);
    if (!item?.raw) return;
    let file = item.file;
    if (!file) {
      try { ({ file } = await shrinkPhoto(item.raw)); } catch { set(list.current.filter((i) => i.key !== key)); return setTrouble("We couldn't open that photo. Try a different one."); }
      patch(key, { file, src: URL.createObjectURL(file) });
    }
    const form = new FormData();
    form.set("photo", file, "photo.jpg");
    const result = await (navigator.onLine ? upload(form).catch(() => null) : null);
    const still = list.current.some((i) => i.key === key);
    if (!result || "problem" in result) {
      if (still) patch(key, { state: "failed" });
      if (!navigator.onLine) setTrouble("You're offline. Check your connection and try again.");
      else if (result?.problem === "signed_out") setTrouble("You've been signed out. Log in again to add photos.");
    } else if (still) patch(key, { state: "ready", path: result.path });
    else onGone(result.path); // Taken away while it was still uploading.
  }
  const line = (key: string) => { queue.current = queue.current.then(() => send(key)); };

  return {
    items, trouble, busy: items.some((i) => i.state === "saving"),
    pick(files: File[]) {
      const room = max - list.current.length, chosen = files.slice(0, room);
      setTrouble(files.length > room ? `You can add ${max} photos. We took the first ${room}.` : undefined);
      const fresh = chosen.map((raw): Picked => ({ key: newId(), src: null, state: "saving", raw }));
      set([...list.current, ...fresh]);
      fresh.forEach(({ key }) => line(key));
    },
    retry(key: string) { setTrouble(undefined); patch(key, { state: "saving" }); line(key); },
    remove(key: string) {
      const gone = list.current.find((i) => i.key === key);
      set(list.current.filter((i) => i.key !== key));
      if (gone?.path) onGone(gone.path);
    },
    /** One place nearer the front. The first one is the cover. */
    forward(key: string) {
      const next = [...list.current], at = next.findIndex((i) => i.key === key);
      if (at > 0) { [next[at - 1], next[at]] = [next[at], next[at - 1]]; set(next); }
    },
  };
}

export function PhotoGrid({ picker, max, labelledBy }: { picker: ReturnType<typeof usePicker>; max: number; labelledBy?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const { items, trouble } = picker, frame = "relative aspect-[4/3] overflow-hidden rounded-panel border";
  return (
    <>
      <input
        ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Photo files" tabIndex={-1} className="hidden"
        // Copied first, then cleared, so choosing the same photo again still counts.
        onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) picker.pick(files); }}
      />
      <ul aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3">
        {items.map((item, i) => {
          const name = `photo ${i + 1}`;
          return (
            <li key={item.key} className={cn(frame, item.state === "failed" ? "border-danger bg-surface" : item.state === "saving" ? "border-dashed border-primary bg-surface" : "border-line bg-surface-soft")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- straight from the person's own phone or account. */}
              {item.src && item.state !== "failed" && <img src={item.src} alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`} className={cn("absolute inset-0 size-full object-cover transition-opacity duration-base", item.state === "saving" && "opacity-25")} />}
              {item.state === "saving" && <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-small font-bold"><LoaderCircle size={30} className="animate-spin text-primary" aria-hidden="true" />Uploading…</div>}
              {item.state === "failed" && (
                <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center text-small font-bold">
                  <CircleAlert size={24} aria-hidden="true" />Upload failed
                  <button type="button" onClick={() => picker.retry(item.key)} className="min-h-11 px-3 font-display font-semibold text-primary underline underline-offset-4">Try again</button>
                </div>
              )}
              <button type="button" aria-label={`Remove ${name}`} onClick={() => picker.remove(item.key)} className="absolute top-0 right-0 grid size-12 place-items-center transition active:scale-90"><span className="grid size-8 place-items-center rounded-full bg-surface text-ink shadow-sticker"><X size={18} strokeWidth={2.4} aria-hidden="true" /></span></button>
              {i > 0 && item.state === "ready" && <button type="button" aria-label={`Move ${name} earlier`} onClick={() => picker.forward(item.key)} className="absolute bottom-0 left-0 grid size-12 place-items-center transition active:scale-90"><span className="grid size-8 place-items-center rounded-full bg-surface text-ink shadow-sticker"><ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" /></span></button>}
              {i === 0 && item.state === "ready" && <span className="absolute bottom-3 left-3 rounded-full bg-primary px-3 py-1 text-caption font-bold text-on-primary">Cover</span>}
            </li>
          );
        })}
        {items.length < max && (
          <li className="aspect-[4/3]">
            <button type="button" onClick={() => input.current?.click()} className="grid size-full place-content-center justify-items-center gap-1 rounded-panel border border-dashed border-primary bg-surface text-small font-bold text-primary transition duration-fast active:scale-[0.97]"><Plus size={28} aria-hidden="true" />{items.length ? "Add more" : "Add photos"}</button>
          </li>
        )}
      </ul>
      {trouble && <p role="alert" className="mt-3 text-center text-small text-danger">{trouble}</p>}
    </>
  );
}
