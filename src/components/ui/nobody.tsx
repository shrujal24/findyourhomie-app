import { cn } from "@/lib/cn";

// Three calm looks in brand colours. Someone always gets the same one, picked by their name.
const LOOKS = [
  { page: "bg-surface-soft", big: "fill-sage", small: "fill-accent", ink: "fill-ink" },
  { page: "bg-sage", big: "fill-surface-soft", small: "fill-accent", ink: "fill-ink" },
  { page: "bg-primary", big: "fill-primary-press", small: "fill-accent", ink: "fill-surface" },
];

/**
 * For someone without a photo: their first letter on soft shapes, or a plain outline when there is no name either.
 * `high` is for large pictures. It keeps the letter near the top, clear of words along the bottom.
 */
export function Nobody({ name, high = false }: { name?: string | null; high?: boolean }) {
  const letter = [...(name?.trim() ?? "")][0]?.toLocaleUpperCase("en-CA"), look = LOOKS[[...(name ?? "")].reduce((sum, c) => sum + c.codePointAt(0)!, 0) % LOOKS.length];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio={high ? "xMidYMin slice" : "xMidYMid slice"} aria-hidden="true" className={cn("size-full", look.page)}>
      <path className={look.big} d="M50 8c17-3 34 7 38 24 4 16-1 30-13 40-12 9-30 12-43 4C18 68 11 52 15 36 19 20 34 11 50 8Z" />
      <circle className={look.small} cx={high ? 69 : 79} cy={high ? 14 : 20} r={high ? 4 : 7} />
      {letter
        ? <text x="50" y={high ? 41 : 51} textAnchor="middle" dominantBaseline="central" fontSize={high ? 34 : 46} className={cn("font-display font-bold", look.ink)}>{letter}</text>
        : <g className={look.ink}><circle cx="50" cy={high ? 32 : 40} r="11" /><path d={high ? "M30 64a20 17 0 0 1 40 0Z" : "M29 74a21 18 0 0 1 42 0Z"} /></g>}
    </svg>
  );
}
