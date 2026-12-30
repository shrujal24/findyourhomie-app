import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "raised" | "yes" | "secondary" | "danger" | "ghost";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary shadow-sticker hover:bg-primary-press",
  // The main button on account screens: solid, softly lit, and it springs back when released.
  raised: "bg-primary text-on-primary shadow-raised ease-spring hover:bg-primary-press",
  // The one tap that moves things forward: Homie, Request, Post.
  yes: "gold-edge bg-primary text-on-primary hover:bg-primary-press",
  secondary: "border-2 border-primary bg-surface text-primary hover:bg-surface-soft hover:text-ink",
  // For a step that ends something, such as blocking someone.
  danger: "bg-danger text-on-primary shadow-sticker hover:opacity-90",
  ghost: "text-ink hover:bg-surface-soft",
};
const sizes: Record<Size, string> = { md: "min-h-12 px-6 text-body", lg: "min-h-14 px-8 text-lead" };

/** Exported so a <Link> can look like a button without nesting one inside the other. */
export function buttonClass({ variant = "primary", size = "md", full = false }: { variant?: Variant; size?: Size; full?: boolean } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-display select-none",
    "transition duration-fast active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
    "font-semibold", variants[variant], sizes[size], full && "w-full",
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant; size?: Size; full?: boolean; loading?: boolean; icon?: ReactNode;
};

export function Button({ variant, size, full, loading = false, icon, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={cn(buttonClass({ variant, size, full }), className)} {...rest}>
      {/* The dots cover the icon, or the label when there is no icon, so the button never changes width. */}
      {icon && <Working on={loading}>{icon}</Working>}
      {icon ? children : <Working on={loading}>{children}</Working>}
    </button>
  );
}

function Working({ on, children }: { on: boolean; children: ReactNode }) {
  return (
    <span className="relative inline-grid place-items-center">
      <span className={cn("inline-flex items-center gap-2", on && "opacity-0")}>{children}</span>
      {on && <span className="absolute"><Dots /></span>}
    </span>
  );
}

export function Dots() {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 animate-pulse rounded-full bg-current" style={{ animationDelay: `${i * 200}ms` }} />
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
        "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition duration-fast active:scale-90 disabled:pointer-events-none disabled:opacity-45",
        tone === "surface" ? "border border-line bg-surface hover:bg-surface-soft" : "bg-surface-soft hover:bg-sage",
        className,
      )}
      {...rest}
    >
      {children}
      {badge > 0 && (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-caption font-bold text-on-accent">{badge}</span>
      )}
    </button>
  );
}

/** The + button. Sits in the page header or beside search, so it never covers content. */
export function AddButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-control gold-edge bg-primary text-on-primary transition duration-fast hover:bg-primary-press active:scale-90 disabled:pointer-events-none disabled:opacity-45",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
