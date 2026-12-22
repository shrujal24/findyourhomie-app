import { cn } from "@/lib/cn";

export function Underline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 20" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M1 17C52 5 118-1 188 2c2 0 2 2 0 2C122 5 62 9 5 20c-4 0-7-2-4-3Z" />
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
