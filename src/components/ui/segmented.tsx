"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Option<T extends string> = { value: T; label: string; icon?: ReactNode };

export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full bg-surface-soft p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "relative inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 font-display text-[15px] font-semibold transition duration-200",
            // Extends the touch area to 44px without making the control taller.
            "after:absolute after:inset-x-0 after:-inset-y-1",
            o.value === value ? "bg-surface text-ink shadow-sticker" : "text-ink-soft",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
