import Image from "next/image";
import { cn } from "@/lib/cn";

export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return <Image src="/brand/logo-mark.png" alt="" width={size} height={size} priority className={className} />;
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-wordmark text-[1.375rem] leading-none font-black tracking-tight", className)}> {/* design-ok: logo lockup size */}
      <span className="text-primary">findyour</span>
      <span className="text-accent">homie</span>
    </span>
  );
}

/** The line under the logo, as in public/brand/logo-*-tagline*.png. Live text here, so it stays sharp and readable when small. */
export const TAGLINE = "People who live like you do";

export function Tagline({ className }: { className?: string }) {
  return <span className={cn("block pl-px font-display text-caption leading-tight font-medium whitespace-nowrap text-ink", className)}>{TAGLINE}</span>;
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
