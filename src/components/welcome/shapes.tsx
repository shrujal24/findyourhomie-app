import { cn } from "@/lib/cn";

/** Soft colour in two corners of the Welcome screen. Decoration only. */
export function CornerBlobs() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 105 147" className="absolute top-0 right-0 w-26 text-mint [@media(max-height:700px)]:w-16 lg:w-56">
        <path fill="currentColor" d="M0 0c4 34 16 58 42 70 30 13 50 34 63 77V0Z" />
      </svg>
      <svg viewBox="0 0 155 70" className="absolute bottom-0 left-0 w-30 text-accent [@media(max-height:700px)]:hidden lg:w-64">
        <path fill="currentColor" d="M0 0c36-4 52 14 68 32 14 15 32 10 52 15 16 4 28 12 35 23H0Z" />
      </svg>
    </div>
  );
}

export function Underline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 20" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M1 17C52 5 118-1 188 2c2 0 2 2 0 2C122 5 62 9 5 20c-4 0-7-2-4-3Z" />
    </svg>
  );
}

export function Sparks({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 38" aria-hidden="true" className={cn("text-accent", className)}>
      <path fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" d="M6 14 9 3M16 21l9-12M22 32l11-6" />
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
