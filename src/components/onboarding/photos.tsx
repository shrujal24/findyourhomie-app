"use client";

import { CircleAlert, LoaderCircle, Plus, X } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/cn";
import { PHOTO_COUNT } from "@/lib/onboarding/questions";
import partyHats from "../../../designs/05-forest/assets/clay/party-hats.png";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Step, type StepProps } from "./step";
import type { PhotoItem } from "./use-photos";

type Props = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem" | "progress" | "label" | "ready" | "nudge"> & {
  items: PhotoItem[];
  trouble?: string;
  onPick: (files: File[]) => void;
  onRetry: (key: string) => void;
  onRemove: (key: string) => void;
  onMain: (key: string) => void;
};

/** Up to six photos. Each one uploads as soon as it is chosen, and the first is the main one. */
export function PhotosQuestion({ items, trouble, onPick, onRetry, onRemove, onMain, ...step }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <Step title="Add your photos" foot={<Homie beside={partyHats} cheer={items.filter((i) => i.state === "ready").length} />} {...step}>
      {({ labelledBy }) => (
        <>
          <input
            ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Photo files" tabIndex={-1} className="hidden"
            // Copied first, then cleared, so choosing the same photo again still counts.
            onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) onPick(files); }}
          />
          <ul aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3">
            {items.map((item, i) => {
              const main = i === 0 && item.state === "ready", name = `Photo ${i + 1}`;
              return (
                <li key={item.key} className={cn(css.photo, "relative overflow-hidden rounded-panel border", item.state === "failed" ? "border-danger bg-surface" : "border-line bg-surface-soft", item.state === "saving" && "border-dashed border-primary bg-surface")}>
                  {/* Straight from the person's own device or account, so there is nothing for Next to resize. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {item.src && item.state !== "failed" && <img src={item.src} alt={main ? "Your main photo" : name} className={cn("absolute inset-0 size-full object-cover object-[50%_40%] transition-opacity duration-base", item.state === "saving" && "opacity-25")} />}
                  {item.state === "saving" && <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-small font-bold"><LoaderCircle size={34} className="animate-spin text-primary" aria-hidden="true" />Uploading…</div>}
                  {item.state === "failed" && (
                    <div role="alert" className="absolute inset-0 grid place-content-center justify-items-center text-small font-bold">
                      <CircleAlert size={26} aria-hidden="true" /><span className="mt-1">Upload failed</span>
                      <button type="button" onClick={() => onRetry(item.key)} className="min-h-11 px-3 font-display font-semibold text-primary underline underline-offset-4">Try again</button>
                    </div>
                  )}
                  {item.state !== "saving" && <button type="button" aria-label={`Remove ${name.toLowerCase()}`} onClick={() => onRemove(item.key)} className="absolute top-0 right-0 grid size-12 place-items-center transition active:scale-90"><span className={cn("grid size-8 place-items-center rounded-full bg-surface text-ink", item.state === "ready" && "shadow-sticker")}><X size={18} strokeWidth={2.4} aria-hidden="true" /></span></button>}
                  {main && <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-caption font-bold whitespace-nowrap text-on-primary">Main photo</span>}
                  {i > 0 && item.state === "ready" && <button type="button" aria-label={`Make ${name.toLowerCase()} the main one`} onClick={() => onMain(item.key)} className="absolute bottom-0 left-1/2 flex min-h-12 -translate-x-1/2 items-center px-2 transition active:scale-95"><span className="rounded-full bg-surface px-3 py-1 text-caption font-bold whitespace-nowrap text-ink shadow-sticker">Make main</span></button>}
                </li>
              );
            })}
            {Array.from({ length: PHOTO_COUNT - items.length }, (_, i) => (
              <li key={`empty${items.length + i}`} className={css.photo}>
                <button type="button" aria-label="Add a photo" onClick={() => input.current?.click()} className="grid size-full place-items-center rounded-panel border border-dashed border-primary bg-surface text-primary transition duration-fast active:scale-[0.97]"><Plus size={30} strokeWidth={2} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
          {trouble && <p role="alert" className="mt-3 text-center text-small text-danger">{trouble}</p>}
        </>
      )}
    </Step>
  );
}
