import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "coral" | "ghost";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary shadow-sticker hover:bg-primary-press",
  secondary: "border-2 border-primary bg-surface text-primary hover:bg-surface-soft hover:text-ink",
  coral: "bg-accent text-on-accent shadow-sticker hover:bg-accent-press",
  ghost: "text-ink hover:bg-surface-soft",
};
const sizes: Record<Size, string> = { md: "min-h-12 px-5 text-base", lg: "min-h-14 px-7 text-lg" };

/** Exported so a <Link> can look like a button without nesting one inside the other. */
export function buttonClass({ variant = "primary", size = "md", full = false }: { variant?: Variant; size?: Size; full?: boolean } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold select-none",
    "transition duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
    variants[variant], sizes[size], full && "w-full",
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant; size?: Size; full?: boolean; loading?: boolean; icon?: ReactNode;
};

export function Button({ variant, size, full, loading = false, icon, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={cn(buttonClass({ variant, size, full }), className)} {...rest}>
      {loading ? <Dots /> : icon}
      {children}
    </button>
  );
}

function Dots() {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </span>
  );
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; badge?: number; tone?: "surface" | "soft" };

export function IconButton({ label, badge = 0, tone = "surface", className, children, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={badge ? `${label}, ${badge} active` : label}
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition duration-200 active:scale-90 disabled:pointer-events-none disabled:opacity-45",
        tone === "surface" ? "bg-surface shadow-sticker hover:bg-surface-soft" : "bg-surface-soft hover:bg-mint",
        className,
      )}
      {...rest}
    >
      {children}
      {badge > 0 && (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-on-accent">{badge}</span>
      )}
    </button>
  );
}

/** Floating + button. Pass `inline` to show it in normal flow (style guide). */
export function Fab({ label, inline = false, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; inline?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "grid size-15 place-items-center rounded-[22px] bg-accent text-on-accent shadow-float transition duration-200 hover:bg-accent-press active:scale-90 disabled:pointer-events-none disabled:opacity-45",
        !inline && "fixed right-5 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+16px)] z-30 lg:hidden",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
