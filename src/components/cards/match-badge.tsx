import { cn } from "@/lib/cn";

const SIZES = { sm: 52, md: 72 };

/** Match score in a little house. The colour warms up with the score; the number always shows. */
export function MatchBadge({ value, size = "md", className }: { value: number; size?: keyof typeof SIZES; className?: string }) {
  const px = SIZES[size];
  const tone = value >= 80 ? ["fill-primary", "text-on-primary"] : value >= 65 ? ["fill-mint", "text-ink"] : ["fill-line", "text-ink"];
  return (
    <span role="img" aria-label={`${value}% match`} className={cn("inline-grid shrink-0 place-items-center", className)} style={{ width: px, height: px }}>
      <svg viewBox="0 0 72 72" className="col-start-1 row-start-1 size-full drop-shadow-badge" aria-hidden="true">
        <path
          d="M31.5 5.6a7 7 0 0 1 9 0l22 18.6A10 10 0 0 1 66 31.8V57a10 10 0 0 1-10 10H16A10 10 0 0 1 6 57V31.8a10 10 0 0 1 3.5-7.6z"
          className={tone[0]} stroke="var(--surface)" strokeWidth="5" strokeLinejoin="round"
        />
      </svg>
      <span className={cn("z-1 col-start-1 row-start-1 translate-y-[12%] text-center font-display leading-none font-bold", tone[1])} aria-hidden="true">
        <span className={size === "md" ? (value === 100 ? "text-body" : "text-title") : value === 100 ? "text-caption" : "text-small"}>{value}%</span>
        {size === "md" && <span className="mt-1 block text-caption font-semibold">match</span>}
      </span>
    </span>
  );
}
