import { cn } from "@/lib/cn";

/** The soft teal corner at the top right of Welcome and the account screens. */
export function TopCorner() {
  return (
    <svg viewBox="0 0 150 130" aria-hidden="true" className="pointer-events-none absolute top-0 right-0 w-36 text-mint [@media(max-height:700px)]:w-24">
      <path fill="currentColor" opacity="0.4" d="M52 20c26 10 42 28 52 56 8 24 24 40 46 48V0H52Z" />
      <path className="text-canvas" fill="currentColor" d="M0 0c16 26 42 34 78 40 34 6 56 26 72 62V0Z" />
      <path fill="currentColor" opacity="0.8" d="M0 0c16 26 42 34 78 40 34 6 56 26 72 62V0Z" />
    </svg>
  );
}

/** Soft colour in two corners on phones and tablets. The coral one steps aside on short phones. */
export function CornerShapes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden lg:hidden">
      <TopCorner />
      <svg viewBox="0 0 169 60" className="absolute bottom-0 left-0 w-36 text-accent opacity-75 [@media(max-height:700px)]:hidden">
        <path fill="currentColor" d="M0 0c34 2 50 18 70 30 22 12 40 8 62 10 16 2 28 10 37 20H0Z" />
      </svg>
    </div>
  );
}

export function Underline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 182 18" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M2 13C56 1 120-2 179 3c4 1 4 7-1 7C118 5 60 7 4 17c-4 1-6-3-2-4Z" />
    </svg>
  );
}

export function Sparks({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 32" aria-hidden="true" className={className}>
      <path fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" d="M5 14 7 4M14 18l8-11M20 26l11-6" />
    </svg>
  );
}

/** Covers the bottom of the artwork so the friends seem to lean on the page. */
export function Wave({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true" className={cn("text-canvas", className)}>
      <path fill="currentColor" d="M0 14C60-8 110 4 160 18s90 14 130 2 70-16 100-4v25H0Z" />
    </svg>
  );
}

// Toronto, as two separate drawings so each layout can place them. They fade out at the bottom.
const FADE = "absolute [mask-image:linear-gradient(black_62%,transparent)]";

export function Tree({ className }: { className?: string }) {
  return (
    <svg viewBox="-12 0 122 250" aria-hidden="true" className={cn(FADE, className)}>
      <path fill="currentColor" opacity="0.45" d="M34 196h16v54H34zM54 178h18v72H54zM76 206h13v44H76z" />
      <g opacity="0.8">
        <path fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" d="M27 250c1-40-1-70 2-116" />
        <path fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" d="M28 172c8-12 18-18 24-34M28 160c-6-10-12-14-16-26" />
        <path fill="currentColor" d="M10 140c-12-2-16-18-6-26-8-14 4-28 16-26 4-14 26-18 34-6 14-4 26 8 22 20 12 6 10 24-2 28-6 12-22 14-30 6-10 10-26 10-34 4Z" />
      </g>
    </svg>
  );
}

export function Tower({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 250" aria-hidden="true" className={cn(FADE, className)}>
      <path fill="currentColor" opacity="0.45" d="M30 214h15v36H30zM48 196h12v54H48zM64 184h15v66H64zM104 160h17v90h-17zM124 188h12v62h-12z" />
      <path fill="currentColor" opacity="0.8" d="M88.4 0h1.2l.9 34h-3ZM86.5 34h5l.8 4v5l-.9 3 .8 14h-6.4l.8-14-.9-3v-5ZM80 60h18l4 5v5l-5 5H81l-5-5v-5ZM84 75h10l2 90 6 85H76l6-85Z" />
    </svg>
  );
}
