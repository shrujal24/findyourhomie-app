"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Gallery } from "@/components/ui/gallery";
import { PROMPTS, type Prompts } from "@/lib/onboarding/questions";
import type { Homie } from "@/lib/types";

export type More = { photos: string[]; prompts: Prompts };

/** The rest of someone's profile: other photos, and the lines they finished. Loaded only when their profile is open. `nothing` shows if they haven't added any. `given` skips the loading. */
export function HomieMore({ homie, nothing, given, onCard }: { homie: Homie; nothing?: ReactNode; given?: More; /** The line already on the card beside this, so it isn't said twice. */ onCard?: string }) {
  const [found, setMore] = useState<More | null>(null), more = given ?? found, known = Boolean(given);
  useEffect(() => {
    if (known) return;
    const stop = new AbortController();
    // Nothing shows if it can't be read: the profile above is complete without it.
    fetch(`/homie-more?of=${homie.id}`, { signal: stop.signal, cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(setMore, () => {});
    return () => stop.abort();
  }, [homie.id, known]);
  if (!more) return null;
  const lines = PROMPTS.filter((p) => more.prompts[p.id] && !onCard?.endsWith(more.prompts[p.id]!));
  if (lines.length + more.photos.length === 0) return nothing;
  return (
    <>
      {lines.length > 0 && (
        <section className="animate-rise">
          <h3 className="mb-2 text-lead font-semibold">In their words</h3>
          <dl className="space-y-3">{lines.map((p) => <div key={p.id} className="rounded-panel bg-surface-soft p-4"><dt className="text-small text-ink-soft">{p.label}</dt><dd className="mt-1 font-medium break-words">{more.prompts[p.id]}</dd></div>)}</dl>
        </section>
      )}
      {more.photos.length > 0 && <section className="animate-rise"><h3 className="mb-2 text-lead font-semibold">More photos</h3><Gallery name={homie.name} photos={more.photos.map((src) => ({ src, direct: true }))} /></section>}
    </>
  );
}
