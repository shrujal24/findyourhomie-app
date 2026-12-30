"use client";

import { CalendarDays, ChevronDown, CircleAlert, CircleCheck, Eye, EyeOff, Search, X } from "lucide-react";
import { useId, useRef, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/cn";

type TextFieldProps = ComponentProps<"input"> & {
  /** Adds "(optional)" after the label. */
  optional?: boolean;
  /** Drawn over the input, in the place of its own text. */
  cover?: ReactNode;
  label: string; hint?: string; error?: string; success?: string; icon?: ReactNode;
  /** A small control at the end of the field. */
  trailing?: ReactNode;
  /** Keeps a line free under the field, so a message never pushes the form down. */
  reserve?: boolean;
  /** A small link that shares the message line, such as Forgot password. */
  aside?: ReactNode;
};

export function TextField({ label, optional, cover, hint, error, success, icon, trailing, reserve, aside, className, id, ...rest }: TextFieldProps) {
  const auto = useId();
  const fieldId = id ?? auto;
  const message = error ?? success ?? hint;
  const note = (message || reserve) && <p id={`${fieldId}-msg`} className={cn("text-small", !aside && "mt-2", reserve && "min-h-5", error ? "text-danger" : "text-ink-soft")}>{message}</p>;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-2 block font-display font-semibold">{label}{optional && <span className="text-small font-normal"> (optional)</span>}</label>
      <div
        className={cn(
          "relative flex min-h-14 items-center gap-2 rounded-field border bg-surface pl-4 transition",
          trailing ? "pr-1" : "pr-4",
          "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary focus-within:outline-4 focus-within:outline-offset-1 focus-within:outline-sage/50 has-disabled:bg-line/40 has-disabled:opacity-60",
          error ? "border-danger" : success ? "border-primary" : "border-line-strong",
        )}
      >
        {icon && <span className="mr-1 shrink-0 text-ink-soft" aria-hidden="true">{icon}</span>}
        {/* 16px text stops iPhone Safari from zooming in on focus */}
        <input
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? `${fieldId}-msg` : undefined}
          className="min-h-13 w-full min-w-0 bg-transparent text-body outline-none placeholder:text-ink-soft"
          {...rest}
        />
        {cover}
        {error && <CircleAlert size={20} className="shrink-0 text-danger" aria-hidden="true" />}
        {!error && success && <CircleCheck size={20} className="shrink-0 text-primary" aria-hidden="true" />}
        {trailing}
      </div>
      {aside ? <div className="flex min-h-11 items-center justify-between gap-3">{note || <span />}{aside}</div> : note}
    </div>
  );
}

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

type DateFieldProps = Omit<TextFieldProps, "type" | "trailing" | "cover" | "value" | "onChange" | "placeholder"> & { value: string; onChange: (value: string) => void };

/**
 * The phone's own date picker, shown as "14 May 2002" everywhere instead of each phone's own format. The real
 * input stays underneath, so the whole field opens the picker. With a mouse or keyboard it shows while in use,
 * because there the day, month and year are typed one by one.
 */
export function DateField({ value, onChange, className, ...rest }: DateFieldProps) {
  const date = new Date(`${value}T00:00:00Z`);
  const shown = value && !Number.isNaN(date.getTime()) ? longDate.format(date) : "";
  return (
    <TextField
      {...rest}
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn("date-field", className)}
      cover={<span aria-hidden="true" className={cn("date-cover pointer-events-none absolute left-4", !shown && "text-ink-soft")}>{shown || "Day, month, year"}</span>}
      trailing={<span aria-hidden="true" className="pointer-events-none grid size-12 shrink-0 place-items-center"><CalendarDays size={22} /></span>}
    />
  );
}

/** A password with a show/hide button. */
export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [shown, setShown] = useState(false);
  const Icon = shown ? EyeOff : Eye;
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      trailing={
        <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)} className="grid size-12 shrink-0 place-items-center rounded-field text-ink-soft transition-colors hover:text-ink">
          <Icon size={20} aria-hidden="true" />
        </button>
      }
    />
  );
}

/** The phone's own list, in our clothes. Pass `option` and `optgroup` elements as children. */
export function SelectField({ label, hint, className, id, ...rest }: ComponentProps<"select"> & { label: string; hint?: string }) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-2 block font-display text-lead font-semibold">{label}</label>
      <div className="relative">
        <select
          id={fieldId}
          aria-describedby={hint ? `${fieldId}-msg` : undefined}
          className="min-h-14 w-full cursor-pointer appearance-none truncate rounded-field border border-line-strong bg-surface pr-12 pl-4 text-body text-ink transition outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary focus-visible:outline-4 focus-visible:outline-offset-1 focus-visible:outline-sage/50 disabled:cursor-default disabled:opacity-60"
          {...rest}
        />
        <ChevronDown size={20} aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-ink-soft" />
      </div>
      {hint && <p id={`${fieldId}-msg`} className="mt-2 text-small text-ink-soft">{hint}</p>}
    </div>
  );
}

type SearchBarProps = { /** 40px high, for the top bar. */ small?: boolean; label: string; placeholder: string; value: string; onChange: (value: string) => void; disabled?: boolean; className?: string };

export function SearchBar({ label, placeholder, value, onChange, disabled, small = false, className }: SearchBarProps) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className={cn("flex items-center gap-2 rounded-full border border-line bg-surface ring-primary focus-within:ring-3 has-disabled:opacity-50 w-full", small ? "h-10 pl-3" : "min-h-12 pl-4", !value && (small ? "pr-3" : "pr-4"), className)}>
      <Search size={small ? 18 : 20} className="shrink-0 text-ink-soft" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        enterKeyHint="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={cn(small ? "-my-0.5 h-11" : "min-h-12", "w-full min-w-0 bg-transparent text-body outline-none placeholder:text-ink-soft [&::-webkit-search-cancel-button]:hidden")} // design-ok: lets the touch area reach past the 40px box
      />
      {value && <button
        type="button"
        aria-label="Clear search"
        onClick={() => { onChange(""); ref.current?.focus(); }}
        className="grid size-11 shrink-0 place-items-center rounded-full text-ink-soft"
      >
        <X size={18} aria-hidden="true" />
      </button>}
    </div>
  );
}

type OtpProps = {
  label: string; value: string; onChange: (value: string) => void; length?: number; error?: string; success?: string; disabled?: boolean;
  name?: string; ref?: Ref<HTMLInputElement>;
  /** As wide as its container, with room kept for a two-line message. */
  full?: boolean;
};

/**
 * One real input sits invisibly over the boxes. That way pasting, backspace and the
 * iPhone "From Messages" code suggestion all work without moving focus between boxes.
 */
export function OtpInput({ label, value, onChange, length = 6, error, success, disabled, name, ref, full }: OtpProps) {
  const id = useId();
  const message = error ?? success;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-display font-semibold">{label}</label>
      <div className={cn("group relative", !full && "max-w-90", disabled && "opacity-45")}>
        <input
          id={id}
          ref={ref}
          name={name}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? `${id}-msg` : undefined}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "");
            // After a wrong code, typing starts a new one, so nobody has to delete six digits first.
            onChange(error && digits.length > length && value.length === length ? digits.slice(length, length * 2) : digits.slice(0, length));
          }}
          onSelect={(e) => { const el = e.currentTarget; el.setSelectionRange(el.value.length, el.value.length); }}
          className="absolute inset-0 z-10 size-full cursor-text text-body opacity-0"
        />
        <div className="flex gap-2" aria-hidden="true">
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              className={cn(
                "grid h-14 min-w-0 flex-1 place-items-center rounded-field border bg-surface font-display text-heading font-semibold transition",
                error ? "border-danger text-danger" : success ? "border-primary bg-surface-soft" : value[i] ? "border-primary" : "border-line-strong",
                i === Math.min(value.length, length - 1) && "group-focus-within:border-primary group-focus-within:ring-1 group-focus-within:ring-primary group-focus-within:outline-4 group-focus-within:outline-offset-1 group-focus-within:outline-sage/50",
              )}
            >
              {value[i] ?? ""}
            </span>
          ))}
        </div>
      </div>
      {(message || full) && <p id={`${id}-msg`} role="status" className={cn("mt-2 text-small", full && "min-h-10", error ? "text-danger" : "text-ink-soft")}>{message}</p>}
    </div>
  );
}

type RangeProps = {
  label: string; min: number; max: number; step?: number; value: [number, number];
  onChange: (value: [number, number]) => void; format?: (n: number) => string; disabled?: boolean;
  /** Only the slider, when the screen shows the label and amounts itself. */
  bare?: boolean;
};

export function RangeSlider({ label, min, max, step = 50, value, onChange, format = String, disabled, bare }: RangeProps) {
  const [low, high] = value;
  const pct = (n: number) => (n - min) / (max - min);
  // A native thumb stays inside its track, so its centre runs from 22px to width - 22px.
  const at = (n: number) => `calc(22px + ${pct(n)} * (100% - 44px))`;
  return (
    <div role="group" aria-label={label} className={cn(disabled && "opacity-45")}>
      {!bare && (
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-display text-lead font-semibold">{label}</span>
          <span className="font-display font-semibold tabular-nums">
            {format(low)} to {format(high)}{high === max && "+"}
          </span>
        </div>
      )}
      <div className="relative mt-1 h-11">
        <div className="absolute inset-x-[22px] top-1/2 h-2 -translate-y-1/2 rounded-full bg-line" />
        <div className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-primary" style={{ left: at(low), right: `calc(100% - ${at(high)})` }} />
        <input
          type="range" className="range-thumb" aria-label={`${label}, minimum`} aria-valuetext={format(low)}
          // When both thumbs meet at the top end, keep the lower one reachable.
          style={{ zIndex: pct(low) > 0.5 ? 2 : 1 }}
          min={min} max={max} step={step} value={low} disabled={disabled}
          onChange={(e) => onChange([Math.min(Number(e.target.value), high - step), high])}
        />
        <input
          type="range" className="range-thumb" aria-label={`${label}, maximum`} aria-valuetext={format(high)}
          style={{ zIndex: 1 }}
          min={min} max={max} step={step} value={high} disabled={disabled}
          onChange={(e) => onChange([low, Math.max(Number(e.target.value), low + step)])}
        />
      </div>
    </div>
  );
}

type TextAreaProps = Omit<ComponentProps<"textarea">, "value" | "onChange" | "maxLength"> & { value: string; onChange: (value: string) => void; max: number; error?: string };

/** A few lines of text, with a count of what is used. Name it with `aria-labelledby` or `aria-label`. */
export function TextArea({ value, onChange, max, error, className, ...rest }: TextAreaProps) {
  const id = useId();
  return (
    <div className={className}>
      <div className={cn("rounded-panel border bg-surface px-4 pt-3 pb-2 transition focus-within:border-primary focus-within:ring-1 focus-within:ring-primary focus-within:outline-4 focus-within:outline-offset-1 focus-within:outline-sage/50", error ? "border-danger" : "border-line-strong")}>
        <textarea rows={2} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}e` : undefined} className="block w-full resize-none bg-transparent text-body outline-none placeholder:text-ink-soft" {...rest} />
        <p className="text-right text-small text-ink-soft tabular-nums">{value.length} of {max}</p>
      </div>
      {error && <p id={`${id}e`} role="alert" className="mt-2 text-small text-danger">{error}</p>}
    </div>
  );
}
