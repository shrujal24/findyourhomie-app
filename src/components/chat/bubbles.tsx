import { ShieldAlert } from "lucide-react";
import Image from "next/image";
import { mentionsMoney } from "@/lib/chat";
import { clock, dayName, sameDay } from "@/lib/chat-time";
import { cn } from "@/lib/cn";
import type { Bubble } from "./store";

const GAP_MS = 5 * 60_000;

type Props = { bubbles: Bubble[]; onRetry?: (id: string) => void; onRemove?: (id: string) => void; onPhoto?: (src: string) => void; /** Made-up chats have no times. */ timeless?: boolean };

/** The messages, grouped by who sent them and when. */
export function Bubbles({ bubbles, onRetry, onRemove, onPhoto, timeless = false }: Props) {
  // One reminder is enough.
  const warned = bubbles.find((b) => !b.mine && b.text && mentionsMoney(b.text))?.id;
  return bubbles.map((b, i) => {
    const before = bubbles[i - 1], after = bubbles[i + 1];
    const newDay = !timeless && (!before || !sameDay(before.at, b.at));
    const last = !after || after.mine !== b.mine || (!timeless && Date.parse(after.at) - Date.parse(b.at) > GAP_MS);
    const said = b.mine ? "You: " : "";
    return (
      <li key={b.id} className={cn("flex flex-col", b.mine ? "items-end" : "items-start", last ? "mb-3" : "mb-1")}>
        {newDay && <p className="my-4 self-center text-small font-semibold text-ink-soft">{dayName(b.at)}</p>}
        <span className="sr-only">{said}</span>
        {b.photo ? (
          // A fixed frame, so nothing moves when the photo arrives.
          <button type="button" onClick={() => onPhoto?.(b.photo!)} aria-label="Open photo" className={cn("relative size-55 overflow-hidden rounded-panel bg-line shadow-sticker transition active:scale-[0.98]", b.fresh && "animate-pop", b.state && "opacity-60")}>
            <Image unoptimized src={b.photo} alt={b.mine ? "Photo you sent" : "Photo they sent"} fill sizes="220px" className="object-cover" />
          </button>
        ) : (
          <p className={cn("max-w-[80%] rounded-panel px-4 py-2 whitespace-pre-wrap [overflow-wrap:anywhere] lg:max-w-105", b.fresh && "animate-pop", b.mine ? "bg-primary text-on-primary" : "bg-surface shadow-sticker", b.state === "failed" && "opacity-60")}>{b.text}</p>
        )}
        {b.state === "failed" ? (
          <p className="flex items-center gap-1 text-small text-danger">
            Not sent.
            <button type="button" onClick={() => onRetry?.(b.id)} className="min-h-11 rounded-full px-2 font-semibold underline underline-offset-2">Try again</button>
            <button type="button" onClick={() => onRemove?.(b.id)} className="min-h-11 rounded-full px-2 font-semibold underline underline-offset-2">Remove</button>
          </p>
        ) : last && !timeless && <p className="mt-1 px-2 text-caption text-ink-soft">{b.state === "sending" ? "Sending…" : clock(b.at)}</p>}
        {b.id === warned && (
          <p className="mt-2 flex max-w-85 items-start gap-2 rounded-control bg-surface-warm px-4 py-3 text-small"><ShieldAlert size={18} className="mt-px shrink-0 text-accent-text" aria-hidden="true" />Never send money before you&apos;ve seen the place and met in person.</p>
        )}
      </li>
    );
  });
}
