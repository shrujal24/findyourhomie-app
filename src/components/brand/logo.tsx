import Image from "next/image";
import { cn } from "@/lib/cn";

export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return <Image src="/brand/homie-mark.png" alt="" width={size} height={size} priority className={className} />;
}

/** "homie" is gold everywhere, on white too (Shrujal's choice). Logos are exempt from the contrast rule; other gold text on white isn't. */
export function Wordmark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn("font-display text-[1.375rem] leading-none font-extrabold tracking-[-0.045em]", className)}> {/* design-ok: logo lockup size */}
      <span className={onDark ? "text-canvas" : "text-primary"}>findyour</span>
      <span className="text-accent">homie</span>
    </span>
  );
}

/** The line under the logo, as in public/brand/logo-*-tagline*.png. Live text here, so it stays sharp and readable when small. */
export const TAGLINE = "People who live like you do";

export function Tagline({ className }: { className?: string }) {
  return <span className={cn("block pl-px font-display text-caption leading-tight font-medium whitespace-nowrap", !className?.includes("text-canvas") && "text-ink", className)}>{TAGLINE}</span>;
}

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark size={size} />
      <span>
        <Wordmark className="block" />
        <Tagline className="mt-1" />
      </span>
    </span>
  );
}
