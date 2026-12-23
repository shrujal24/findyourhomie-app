"use client";

import { LifestyleIcon } from "@/components/brand/lifestyle-icon";
import { cn } from "@/lib/cn";
import { LIFESTYLE, type LifestyleId } from "@/lib/lifestyle";
import { Tick } from "./step";

type Props = { legend: string; options: readonly LifestyleId[]; value: readonly LifestyleId[]; onChange: (value: LifestyleId[]) => void };

/** Pick any that fit. Big tiles, for questions with up to about eight answers. */
export function AnswerTiles({ legend, options, value, onChange }: Props) {
  return (
    <fieldset className="stagger grid grid-cols-2 gap-3 sm:grid-cols-3">
      <legend className="sr-only">{legend}</legend>
      {options.map((id) => {
        const on = value.includes(id);
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== id) : [...value, id])}
            className={cn("relative flex min-h-28 [@media(min-height:800px)]:min-h-32 flex-col items-start justify-between rounded-panel border-2 p-4 text-left font-display font-semibold transition duration-fast active:scale-[0.96] [@media(max-height:700px)]:min-h-24 [@media(max-height:700px)]:p-3", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}
          >
            <span className={cn("transition-transform duration-base ease-spring", on && "scale-115 -rotate-6")}><LifestyleIcon name={LIFESTYLE[id].icon} size={38} /></span>
            {LIFESTYLE[id].label}
            <Tick on={on} className="absolute top-3 right-3" />
          </button>
        );
      })}
    </fieldset>
  );
}
