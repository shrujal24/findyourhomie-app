import { Check } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { LifestyleIcon, type LifestyleIconName } from "@/components/brand/lifestyle-icon";
import { LIFESTYLE, toChips, type LifestyleId } from "@/lib/lifestyle";

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

type StickerProps = { icon?: LifestyleIconName; label: string; tilt?: number; tone?: "plain" | "shared"; size?: "sm" | "md" | "lg" };

/** Read-only lifestyle sticker: a white die-cut pill, slightly tilted. */
export function StickerChip({ icon, label, tilt, tone = "plain", size = "md" }: StickerProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full border-[3px] border-surface font-display font-semibold whitespace-nowrap text-ink shadow-sticker",
        size === "sm" && "h-8 gap-2 px-2 text-small",
        size === "md" && "h-10 gap-2 px-4 text-small",
        size === "lg" && "h-12 gap-2 px-4 text-body",
        tone === "shared" ? "bg-[color-mix(in_srgb,var(--mint)_55%,var(--surface))]" : "bg-surface",
        tilt !== undefined && TILTS[tilt % TILTS.length],
      )}
    >
      {icon && <LifestyleIcon name={icon} size={size === "sm" ? 19 : size === "md" ? 23 : 26} />}
      <span className="truncate">{label}</span>
    </span>
  );
}

export function LifestyleChips({ ids, shared = false, size, tilted = false, max, className }: { ids: readonly LifestyleId[]; shared?: boolean; max?: number; size?: "sm" | "md"; tilted?: boolean; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {toChips(ids, max).map(({ key, icon, label }, i) => (
        <li key={key} className="max-w-full min-w-0">
          <StickerChip icon={icon} label={label} tone={shared ? "shared" : "plain"} size={size} tilt={tilted ? i : undefined} />
        </li>
      ))}
    </ul>
  );
}

// Solid against outline shows the choice. No tick: it would widen the pill and move its neighbours.
const pill = (on: boolean) => cn("relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 px-4 font-display text-small font-semibold transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary active:scale-95", on ? "border-primary bg-primary text-on-primary shadow-sticker" : "border-line bg-surface text-ink hover:border-line-strong");
const PILL_INPUT = "absolute inset-0 size-full cursor-pointer appearance-none rounded-full outline-none";

type PillSelectProps = { legend: string; hint: string; options: readonly { id: string; label: string }[]; value: readonly string[]; onChange: (value: string[]) => void };

/** Any of a few short answers, in words only. The hint is read out when it changes. */
export function PillSelect({ legend, hint, options, value, onChange }: PillSelectProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-display text-lead font-semibold">{legend}</legend>
      <p role="status" className="mt-1 text-small text-ink-soft">{hint}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(({ id, label }) => {
          const on = value.includes(id);
          return (
            <label key={id} className={pill(on)}>
              <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((v) => v !== id) : [...value, id])} className={PILL_INPUT} />
              {label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

type PillChoiceProps<T extends string | number> = { /** One row that scrolls sideways to the screen's edges, for filters above a list. */ oneRow?: boolean; legend: string; hideLegend?: boolean; hint?: string; options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void };

/** One short answer from a few, such as a distance. Real radio buttons, so arrow keys work. */
export function PillChoice<T extends string | number>({ legend, hideLegend = false, oneRow = false, hint, options, value, onChange }: PillChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0" aria-describedby={hint ? `${name}h` : undefined}>
      <legend className={hideLegend ? "sr-only" : "font-display font-semibold"}>{legend}</legend>
      {hint && <p id={`${name}h`} className="mt-1 text-small text-ink-soft">{hint}</p>}
      <div className={cn("flex gap-2", oneRow ? "no-scrollbar overflow-x-auto scroll-px-(--gutter) px-(--gutter) py-1 *:shrink-0" : "flex-wrap", !hideLegend && "mt-3")}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <label key={o.value} className={pill(on)}>
              <input type="radio" name={name} checked={on} onChange={() => onChange(o.value)} className={PILL_INPUT} />
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

type ChipSelectProps = {
  legend: string;
  hint?: string;
  options: LifestyleId[];
  value: LifestyleId[];
  onChange: (value: LifestyleId[]) => void;
  /** Stops further picks once reached, e.g. 3 deal-breakers. */
  max?: number;
  disabled?: boolean;
};

/** Multi-select sticker chips. Each one is a toggle button. */
export function ChipSelect({ legend, hint, options, value, onChange, max, disabled }: ChipSelectProps) {
  const full = max !== undefined && value.length >= max;
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="font-display text-lead font-semibold">{legend}</legend>
      {hint && <p className="mt-1 text-small text-ink-soft">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((id) => {
          const on = value.includes(id);
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              disabled={!on && full}
              onClick={() => onChange(on ? value.filter((v) => v !== id) : [...value, id])}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 font-display text-small font-semibold transition duration-fast active:scale-95 disabled:pointer-events-none disabled:opacity-45",
                on ? "border-primary bg-primary text-on-primary shadow-sticker" : "border-line bg-surface text-ink hover:border-line-strong",
              )}
            >
              {on ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : <LifestyleIcon name={LIFESTYLE[id].icon} size={21} />}
              {LIFESTYLE[id].label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
