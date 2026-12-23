"use client";

import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";
import css from "./onboarding.module.css";
import { Step, Tick, type StepProps } from "./step";

export type Option<T extends string> = { id: T; label: string; art: StaticImageData };

type Props<T extends string> = Omit<StepProps, "ready" | "nudge" | "wide"> & {
  options: readonly Option<T>[];
  /** Whether one answer or several can be picked. Uses real radio buttons or checkboxes to match. */
  mode: "single" | "multiple";
  value: readonly T[];
  onChange: (value: T[]) => void;
  /** Set for a question that needs an answer: Continue stays faded, and says this when tapped. Optional without it. */
  required?: { nudge: string; early: boolean };
};

/**
 * One lifestyle question with picture tiles: food now, and languages, sleep, cleanliness, guests, smoking,
 * drinking, pets and working from home later. It holds no answers and does no saving; the page does both.
 */
export function LifestyleQuestion<T extends string>({ options, mode, value, onChange, required, ...step }: Props<T>) {
  const ready = !required || value.length > 0;
  return (
    <Step {...step} ready={ready} nudge={required?.early && !ready ? required.nudge : undefined}>
      {(ids) => <LifestyleTiles options={options} mode={mode} value={value} onChange={onChange} {...ids} />}
    </Step>
  );
}

/** The tiles on their own. Real radio buttons or checkboxes, so keyboards and screen readers work as people expect. */
export function LifestyleTiles<T extends string>({ options, mode, value, onChange, labelledBy, describedBy }: Pick<Props<T>, "options" | "mode" | "value" | "onChange"> & { labelledBy: string; describedBy?: string }) {
  return (
    <div role={mode === "single" ? "radiogroup" : "group"} aria-labelledby={labelledBy} aria-describedby={describedBy} className={css.tiles}>
      {options.map(({ id, label, art }) => {
        const on = value.includes(id);
        return (
          <label key={id} data-on={on || undefined} className={cn(css.tile, "relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-panel border px-1 py-3 text-center text-body font-bold tracking-tight wrap-anywhere transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink active:scale-[0.98]", on ? "border-primary bg-surface-soft" : "border-line bg-surface")}>
            {/* The real control covers the whole tile, so any part of it works, exactly once. */}
            <input
              type={mode === "single" ? "radio" : "checkbox"}
              name={labelledBy}
              value={id}
              checked={on}
              onChange={() => onChange(mode === "single" ? [id] : on ? value.filter((v) => v !== id) : [...value, id])}
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none"
            />
            <Image src={art} alt="" loading="eager" sizes="96px" className={cn(css.art, "pointer-events-none transition-transform duration-base ease-spring", on && "scale-107")} />
            {label}
            <Tick on={on} small className="pointer-events-none absolute top-3 right-3" />
          </label>
        );
      })}
    </div>
  );
}
