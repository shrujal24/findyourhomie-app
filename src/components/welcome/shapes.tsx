import { cn } from "@/lib/cn";

export function Sparks({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 34 32" aria-hidden="true" className={className}>
      <path fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" d="M5 14 7 4M14 18l8-11M20 26l11-6" />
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
