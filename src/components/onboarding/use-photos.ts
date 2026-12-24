"use client";

import { useRef, useState } from "react";
import { photoId, PHOTO_COUNT, SAVE_PROBLEMS, type PhotosResult } from "@/lib/onboarding/questions";
import { hueOf, shrinkPhoto } from "@/lib/shrink-photo";

export type PhotoItem = { key: string; src: string | null; state: "saving" | "ready" | "failed"; id?: string; raw?: File; file?: Blob; hue?: number | null };

/** Where photos are kept. The design preview passes a pretend one. */
export type PhotoStore = {
  add: (form: FormData) => Promise<PhotosResult>;
  remove: (id: string, hue: number | null) => Promise<PhotosResult>;
  main: (id: string, hue: number | null) => Promise<PhotosResult>;
};

let made = 0;

/** The photos as the person sees them. Changes show at once and are saved one at a time, in order. */
export function usePhotos(saved: string[], store: PhotoStore) {
  const [items, draw] = useState<PhotoItem[]>(() => saved.map((src) => ({ key: photoId(src), id: photoId(src), src, state: "ready" })));
  const [trouble, setTrouble] = useState<string>();
  // The newest list, for work that finishes long after the tap that started it.
  const list = useRef(items);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const set = (next: PhotoItem[]) => { list.current = next; draw(next); };
  const patch = (key: string, change: Partial<PhotoItem>) => set(list.current.map((i) => (i.key === key ? { ...i, ...change } : i)));
  /** Saved photos in the order our server has them, then the rest. */
  const sort = (photos: string[]) => {
    const place = (i: PhotoItem) => { const at = i.id ? photos.findIndex((src) => photoId(src) === i.id) : -1; return at < 0 ? PHOTO_COUNT : at; };
    set([...list.current].sort((a, b) => place(a) - place(b)));
  };
  const line = (job: () => Promise<void>) => { queue.current = queue.current.then(job, job); };
  const ask = async (call: () => Promise<PhotosResult>): Promise<PhotosResult> => {
    try {
      if (navigator.onLine) return await call();
    } catch { /* Explained below. */ }
    return { ok: false, problem: navigator.onLine ? "unavailable" : "offline" };
  };
  const hueFor = async (item?: PhotoItem) => {
    if (!item || item.hue !== undefined) return item?.hue ?? null;
    try { return await hueOf(await (await fetch(item.src!)).blob()); } catch { return null; }
  };

  const upload = async (key: string) => {
    const item = list.current.find((i) => i.key === key);
    if (!item?.raw) return;
    let { file, hue } = item;
    if (!file) {
      try {
        ({ file, hue } = await shrinkPhoto(item.raw));
      } catch {
        set(list.current.filter((i) => i.key !== key));
        return setTrouble("We couldn't open that photo. Try a different one.");
      }
      patch(key, { file, hue, src: URL.createObjectURL(file) });
    }
    const form = new FormData();
    form.set("photo", file, "photo.jpg");
    form.set("hue", String(hue ?? ""));
    const result = await ask(() => store.add(form));
    if (!result.ok) { patch(key, { state: "failed" }); return setTrouble(result.problem === "unavailable" ? undefined : SAVE_PROBLEMS[result.problem]); }
    patch(key, { state: "ready", id: photoId(result.photos.at(-1)!) });
    sort(result.photos);
  };

  /** Shows the new order at once, and puts the old one back if it can't be saved. */
  const change = (next: PhotoItem[], save: () => Promise<PhotosResult>) => {
    const before = list.current;
    setTrouble(undefined);
    set(next);
    line(async () => {
      const result = await ask(save);
      if (result.ok) return sort(result.photos);
      const kept = before.filter((i) => i.id).map((old) => list.current.find((i) => i.key === old.key) ?? old);
      set([...kept, ...list.current.filter((i) => !kept.some((k) => k.key === i.key))]);
      setTrouble(result.problem === "unavailable" ? "We couldn't save that. Please try again." : SAVE_PROBLEMS[result.problem]);
    });
  };

  return {
    items, trouble,
    pick: (files: File[]) => {
      const room = PHOTO_COUNT - list.current.length, chosen = files.slice(0, room);
      setTrouble(files.length > room ? `You can add ${PHOTO_COUNT} photos. We took the first ${room}.` : undefined);
      const fresh = chosen.map((raw): PhotoItem => ({ key: `new${++made}`, src: null, state: "saving", raw }));
      set([...list.current, ...fresh]);
      fresh.forEach(({ key }) => line(() => upload(key)));
    },
    retry: (key: string) => { setTrouble(undefined); patch(key, { state: "saving" }); line(() => upload(key)); },
    remove: (key: string) => {
      const item = list.current.find((i) => i.key === key), rest = list.current.filter((i) => i.key !== key);
      if (!item?.id) { setTrouble(undefined); return set(rest); }
      // Taking away the main photo makes the next one the main one, so the card needs its colour.
      change(rest, async () => store.remove(item.id!, await hueFor(rest.find((i) => i.id))));
    },
    main: (key: string) => {
      const item = list.current.find((i) => i.key === key);
      if (item?.id) change([item, ...list.current.filter((i) => i.key !== key)], async () => store.main(item.id!, await hueFor(item)));
    },
    /** Waits for everything under way. False if a photo still needs attention. */
    finish: async () => {
      for (let seen; seen !== queue.current; ) { seen = queue.current; await seen; }
      return list.current.every((i) => i.state === "ready");
    },
  };
}
