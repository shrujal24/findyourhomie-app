import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { LifestyleIcon, type LifestyleIconName } from "@/components/brand/lifestyle-icon";
import { LIFESTYLE, toChips, type LifestyleId } from "@/lib/lifestyle";

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

type StickerProps = { icon?: LifestyleIconName; label: string; tilt?: number; tone?: "plain" | "shared"; size?: "sm" | "md" };

/** Read-only lifestyle sticker: a white die-cut pill, slightly tilted. */
export function StickerChip({ icon, label, tilt, tone = "plain", size = "md" }: StickerProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full border-[3px] border-surface font-display font-semibold whitespace-nowrap text-ink shadow-sticker",
        size === "sm" ? "h-8 gap-1.5 px-2.5 text-[13px]" : "h-10 gap-2 px-3.5 text-[15px]",
        tone === "shared" ? "bg-[color-mix(in_srgb,var(--mint)_55%,var(--surface))]" : "bg-surface",
        tilt !== undefined && TILTS[tilt % TILTS.length],
      )}
    >
      {icon && <LifestyleIcon name={icon} size={size === "sm" ? 19 : 23} />}
      <span className="truncate">{label}</span>
    </span>
  );
}

export function LifestyleChips({ ids, shared = false, size, tilted = true, max, className }: { ids: readonly LifestyleId[]; shared?: boolean; max?: number; size?: "sm" | "md"; tilted?: boolean; className?: string }) {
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
      <legend className="font-display text-lg font-semibold">{legend}</legend>
      {hint && <p className="mt-0.5 text-sm text-ink-soft">{hint}</p>}
      <div className="mt-3 flex flex-wrap gap-2.5">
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
                "inline-flex h-11 items-center gap-2 rounded-full border-2 px-4 font-display text-[15px] font-semibold transition duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-45",
                on ? "-rotate-1 border-primary bg-primary text-on-primary shadow-sticker" : "border-line bg-surface text-ink hover:border-line-strong",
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
